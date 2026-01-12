// 백엔드 프록시 서버 (Node.js + Express)
// API 키를 안전하게 보관하고 프론트엔드 요청을 LLM API로 전달합니다

const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// 미들웨어
app.use(cors());
app.use(express.json());

// Serve static files (HTML, CSS, JS) from the root directory
app.use(express.static(path.join(__dirname)));

// Serve index.html for root path
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// OpenAI API 엔드포인트
app.post('/api/openai/chat', async (req, res) => {
    try {
        const { messages, temperature, max_tokens, stream } = req.body;

        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
                model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
                messages,
                temperature: temperature || 0.7,
                max_tokens: max_tokens || 1000,
                stream: stream || false
            })
        });

        if (stream) {
            // 스트리밍 응답
            res.setHeader('Content-Type', 'text/event-stream');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');

            response.body.pipe(res);
        } else {
            // 일반 응답
            const data = await response.json();
            res.json(data);
        }
    } catch (error) {
        console.error('OpenAI API 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// Claude API 엔드포인트
app.post('/api/claude/chat', async (req, res) => {
    try {
        const { messages, max_tokens, stream } = req.body;

        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': process.env.ANTHROPIC_API_KEY,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: process.env.CLAUDE_MODEL || 'claude-3-sonnet-20240229',
                messages,
                max_tokens: max_tokens || 1000,
                stream: stream || false
            })
        });

        if (stream) {
            res.setHeader('Content-Type', 'text/event-stream');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');

            response.body.pipe(res);
        } else {
            const data = await response.json();
            res.json(data);
        }
    } catch (error) {
        console.error('Claude API 오류:', error);
        res.status(500).json({ error: '서버 오류가 발생했습니다.' });
    }
});

// Ollama 프록시 엔드포인트
app.post('/api/ollama/chat', async (req, res) => {
    try {
        const { messages, model, stream } = req.body;

        const response = await fetch('http://localhost:11434/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: model || 'llama2',
                messages,
                stream: stream || false
            })
        });

        if (stream) {
            res.setHeader('Content-Type', 'text/event-stream');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');

            response.body.pipe(res);
        } else {
            const data = await response.json();
            res.json(data);
        }
    } catch (error) {
        console.error('Ollama API 오류:', error);
        res.status(500).json({ error: 'Ollama 서버에 연결할 수 없습니다.' });
    }
});

// Gemini API 엔드포인트
app.post('/api/gemini/chat', async (req, res) => {
    try {
        const { messages, temperature, max_tokens, stream } = req.body;
        const apiKey = process.env.GEMINI_API_KEY;
        const model = process.env.GEMINI_MODEL || 'gemini-pro';

        if (!apiKey) {
            return res.status(500).json({ error: 'GEMINI_API_KEY가 서버에 설정되지 않았습니다.' });
        }

        // 메시지 형식 변환 (OpenAI -> Gemini)
        const contents = messages.map(msg => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
        }));

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents,
                generationConfig: {
                    temperature: temperature || 0.7,
                    maxOutputTokens: max_tokens || 1000
                }
            })
        });

        const data = await response.json();

        if (!response.ok) {
            console.error('Gemini API Error:', data);
            throw new Error(data.error?.message || 'Gemini API call failed');
        }

        if (!data.candidates || data.candidates.length === 0) {
            throw new Error('No candidates returned from Gemini API');
        }

        const candidate = data.candidates[0];

        // Check for safety blocking or other finish reasons
        if (candidate.finishReason && candidate.finishReason !== 'STOP') {
            console.log('Gemini finished with reason:', candidate.finishReason);

            // If marked as safety, return a friendly message
            if (candidate.finishReason === 'SAFETY') {
                res.json({
                    choices: [{
                        message: {
                            role: 'assistant',
                            content: "죄송합니다. 이 질문에 대해서는 안전 정책상 답변해 드릴 수 없습니다."
                        }
                    }]
                });
                return;
            }

            // Other reasons
            if (!candidate.content || !candidate.content.parts) {
                throw new Error(`Gemini stopped with reason: ${candidate.finishReason}`);
            }
        }

        // 응답 형식 변환 (Gemini -> OpenAI Style for consistency)
        const reply = candidate.content.parts[0].text;

        res.json({
            choices: [{
                message: {
                    role: 'assistant',
                    content: reply
                }
            }]
        });

    } catch (error) {
        console.error('Gemini API 오류:', error);
        res.status(500).json({ error: error.message });
    }
});

// 헬스 체크
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
    console.log(`🚀 프록시 서버가 포트 ${PORT}에서 실행 중입니다.`);
    console.log(`📝 OpenAI 엔드포인트: http://localhost:${PORT}/api/openai/chat`);
    console.log(`📝 Claude 엔드포인트: http://localhost:${PORT}/api/claude/chat`);
    console.log(`📝 Gemini 엔드포인트: http://localhost:${PORT}/api/gemini/chat`);
    console.log(`📝 Ollama 엔드포인트: http://localhost:${PORT}/api/ollama/chat`);
});




