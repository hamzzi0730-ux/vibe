// LLM 통합 - ChatEXAONE
// 여러 LLM 제공자를 지원합니다 (OpenAI, Anthropic Claude, Ollama 등)

class LLMIntegration {
    constructor() {
        this.chatMessages = document.getElementById('chatMessages');
        this.chatInputs = document.querySelectorAll('.chat-input'); // Get ALL chat inputs
        this.sendBtns = document.querySelectorAll('#sendBtn, [id="sendBtn"]'); // Get ALL send buttons
        this.welcomeSection = document.getElementById('welcomeSection');
        this.chatContainer = document.querySelector('.chat-container');

        this.conversationHistory = [];
        this.isProcessing = false;

        // LLM 설정 (여기서 사용할 제공자를 선택)
        this.config = {
            provider: 'openai', // 'openai', 'claude', 'gemini', 'ollama' 중 선택
            apiKey: '', // API key should be set via environment variable or backend proxy
            model: 'gpt-4-turbo', // GPT-4 Turbo - Latest features, 128K context
            temperature: 0.7,
            maxTokens: 1000,
            stream: false // Set to true for streaming responses
        };

        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Attach event listeners to ALL chat inputs (both home and chat mode)
        this.chatInputs.forEach(chatInput => {
            // Enter 키로 전송
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage(chatInput);
                }
            });
        });

        // Attach event listeners to ALL send buttons
        this.sendBtns.forEach(sendBtn => {
            sendBtn.addEventListener('click', () => {
                // Find the corresponding input (same parent)
                const inputContainer = sendBtn.closest('.input-section, .input-section-home');
                const chatInput = inputContainer.querySelector('.chat-input');
                this.sendMessage(chatInput);
            });
        });
    }

    async sendMessage(inputElement) {
        // Use the provided input element or fall back to the first one
        const activeInput = inputElement || this.chatInputs[0];
        const message = activeInput.value.trim();

        if (!message || this.isProcessing) return;

        // 환영 화면 숨기기 및 채팅 모드 전환
        if (!this.chatMessages.classList.contains('active')) {
            document.querySelector('.main-content').classList.add('chat-mode');
            this.chatMessages.classList.add('active');
            this.chatContainer.classList.add('has-messages');
        }

        // 사용자 메시지 추가
        this.addMessage(message, 'user');
        
        // Clear ALL inputs
        this.chatInputs.forEach(input => input.value = '');

        // 대화 기록에 추가
        this.conversationHistory.push({
            role: 'user',
            content: message
        });

        // 로딩 표시
        const loadingId = this.showLoading();
        this.isProcessing = true;

        try {
            // LLM 응답 받기
            await this.getLLMResponse(message, loadingId);
        } catch (error) {
            console.error('LLM 오류:', error);
            this.removeLoading(loadingId);
            this.addMessage('죄송합니다. 오류가 발생했습니다. 다시 시도해주세요.', 'assistant');
        } finally {
            this.isProcessing = false;
        }
    }

    async getLLMResponse(userMessage, loadingId) {
        const provider = this.config.provider;

        if (provider === 'openai') {
            await this.getOpenAIResponse(userMessage, loadingId);
        } else if (provider === 'claude') {
            await this.getClaudeResponse(userMessage, loadingId);
        } else if (provider === 'gemini') {
            await this.getGeminiResponse(userMessage, loadingId);
        } else if (provider === 'ollama') {
            await this.getOllamaResponse(userMessage, loadingId);
        } else {
            // 기본 데모 응답
            await this.getDemoResponse(userMessage, loadingId);
        }
    }

    // OpenAI API 연동 (via Backend Proxy)
    async getOpenAIResponse(userMessage, loadingId) {
        try {
            // Use backend proxy instead of direct API call
            const apiUrl = window.location.hostname === 'localhost' 
                ? 'http://localhost:3001/api/openai/chat'
                : '/api/openai/chat'; // Use relative URL in production
            
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    messages: this.conversationHistory,
                    temperature: this.config.temperature,
                    max_tokens: this.config.maxTokens,
                    stream: this.config.stream
                })
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            this.removeLoading(loadingId);

            if (this.config.stream) {
                await this.handleStreamResponse(response);
            } else {
                const data = await response.json();
                const assistantMessage = data.choices[0].message.content;
                this.addMessage(assistantMessage, 'assistant');
                this.conversationHistory.push({
                    role: 'assistant',
                    content: assistantMessage
                });
            }
        } catch (error) {
            this.removeLoading(loadingId);
            this.addMessage(`⚠️ 오류가 발생했습니다: ${error.message}. Render에서 OPENAI_API_KEY 환경 변수를 확인하세요.`, 'assistant');
            console.error('OpenAI API Error:', error);
        }
    }

    // Gemini API 연동 (via Backend)
    async getGeminiResponse(userMessage, loadingId) {
        try {
            const response = await fetch('http://localhost:3001/api/gemini/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    messages: this.conversationHistory,
                    temperature: this.config.temperature,
                    max_tokens: this.config.maxTokens,
                    stream: false // Gemini backend implement currently non-streaming
                })
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.error || 'Server Error');
            }

            const data = await response.json();
            const assistantMessage = data.choices[0].message.content;

            this.removeLoading(loadingId);
            this.addMessage(assistantMessage, 'assistant');
            this.conversationHistory.push({
                role: 'assistant',
                content: assistantMessage
            });

        } catch (error) {
            this.removeLoading(loadingId);
            this.addMessage(`⚠️ Gemini 오류: ${error.message}`, 'assistant');
        }
    }

    // Claude API 연동
    async getClaudeResponse(userMessage, loadingId) {
        if (!this.config.apiKey) {
            this.removeLoading(loadingId);
            this.addMessage('⚠️ Anthropic API 키가 설정되지 않았습니다.', 'assistant');
            return;
        }

        try {
            const response = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': this.config.apiKey,
                    'anthropic-version': '2023-06-01'
                },
                body: JSON.stringify({
                    model: this.config.model,
                    messages: this.conversationHistory,
                    max_tokens: this.config.maxTokens,
                    stream: this.config.stream
                })
            });

            this.removeLoading(loadingId);

            if (this.config.stream) {
                await this.handleStreamResponse(response);
            } else {
                const data = await response.json();
                const assistantMessage = data.content[0].text;
                this.addMessage(assistantMessage, 'assistant');
                this.conversationHistory.push({
                    role: 'assistant',
                    content: assistantMessage
                });
            }
        } catch (error) {
            throw error;
        }
    }

    // Ollama (로컬 LLM) 연동
    async getOllamaResponse(userMessage, loadingId) {
        try {
            const response = await fetch('http://localhost:11434/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: this.config.model || 'llama2',
                    messages: this.conversationHistory,
                    stream: this.config.stream
                })
            });

            this.removeLoading(loadingId);

            if (this.config.stream) {
                await this.handleOllamaStream(response);
            } else {
                const data = await response.json();
                const assistantMessage = data.message.content;
                this.addMessage(assistantMessage, 'assistant');
                this.conversationHistory.push({
                    role: 'assistant',
                    content: assistantMessage
                });
            }
        } catch (error) {
            this.removeLoading(loadingId);
            this.addMessage('⚠️ Ollama 서버에 연결할 수 없습니다. http://localhost:11434 에서 Ollama가 실행 중인지 확인하세요.', 'assistant');
        }
    }

    // 스트리밍 응답 처리
    async handleStreamResponse(response) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let assistantMessage = '';
        const messageId = 'msg-' + Date.now();

        // 빈 메시지 생성
        this.addMessage('', 'assistant', messageId);
        const messageElement = document.getElementById(messageId);

        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split('\n').filter(line => line.trim() !== '');

                for (const line of lines) {
                    if (line.startsWith('data: ')) {
                        const data = line.slice(6);
                        if (data === '[DONE]') continue;

                        try {
                            const parsed = JSON.parse(data);
                            const content = parsed.choices[0]?.delta?.content || '';
                            assistantMessage += content;
                            messageElement.textContent = assistantMessage;

                            // 자동 스크롤
                            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
                        } catch (e) {
                            // JSON 파싱 오류 무시
                        }
                    }
                }
            }

            this.conversationHistory.push({
                role: 'assistant',
                content: assistantMessage
            });
        } catch (error) {
            console.error('스트리밍 오류:', error);
        }
    }

    // Ollama 스트리밍 처리
    async handleOllamaStream(response) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let assistantMessage = '';
        const messageId = 'msg-' + Date.now();

        this.addMessage('', 'assistant', messageId);
        const messageElement = document.getElementById(messageId);

        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split('\n').filter(line => line.trim() !== '');

                for (const line of lines) {
                    try {
                        const parsed = JSON.parse(line);
                        const content = parsed.message?.content || '';
                        assistantMessage += content;
                        messageElement.textContent = assistantMessage;

                        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
                    } catch (e) {
                        // JSON 파싱 오류 무시
                    }
                }
            }

            this.conversationHistory.push({
                role: 'assistant',
                content: assistantMessage
            });
        } catch (error) {
            console.error('스트리밍 오류:', error);
        }
    }

    // 데모 응답 (API 키 없이 테스트용)
    async getDemoResponse(userMessage, loadingId) {
        // 실제 응답을 시뮬레이션하기 위한 지연
        await new Promise(resolve => setTimeout(resolve, 1000));

        this.removeLoading(loadingId);

        const demoResponses = [
            '안녕하세요! 저는 ChatEXAONE AI 어시스턴트입니다. 현재 데모 모드로 실행 중입니다. 실제 LLM을 사용하려면 llm-integration.js에서 API 키를 설정해주세요.',
            '흥미로운 질문이네요! 실제 LLM 연동 시 더 자세한 답변을 받으실 수 있습니다.',
            '도움이 되었으면 좋겠습니다. 다른 질문이 있으신가요?',
            '더 자세한 정보가 필요하시면 말씀해주세요!',
            '제가 도와드릴 수 있는 것이 있나요?'
        ];

        const randomResponse = demoResponses[Math.floor(Math.random() * demoResponses.length)];
        this.addMessage(`📝 [데모 모드] ${randomResponse}`, 'assistant');

        this.conversationHistory.push({
            role: 'assistant',
            content: randomResponse
        });
    }

    addMessage(content, role, id = null) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${role}`;

        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        
        if (id) {
            messageContent.id = id;
        }

        // Format the content with markdown-like styling
        if (role === 'assistant') {
            messageContent.innerHTML = this.formatMessage(content);
        } else {
            messageContent.textContent = content;
        }

        messageDiv.appendChild(messageContent);
        this.chatMessages.appendChild(messageDiv);

        // 스크롤을 맨 아래로
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }
    
    // Format message with markdown-like styling
    formatMessage(text) {
        let formatted = text;
        
        // Convert **bold** to <strong>
        formatted = formatted.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        
        // Convert *italic* or _italic_ to <em>
        formatted = formatted.replace(/\*(.+?)\*/g, '<em>$1</em>');
        formatted = formatted.replace(/_(.+?)_/g, '<em>$1</em>');
        
        // Convert `code` to <code>
        formatted = formatted.replace(/`(.+?)`/g, '<code>$1</code>');
        
        // Convert ### Headers to <h3>
        formatted = formatted.replace(/^### (.+)$/gm, '<h3>$1</h3>');
        formatted = formatted.replace(/^## (.+)$/gm, '<h2>$1</h2>');
        formatted = formatted.replace(/^# (.+)$/gm, '<h1>$1</h1>');
        
        // Convert bullet points (-, *, •) to <ul><li>
        formatted = formatted.replace(/^[\-\*•] (.+)$/gm, '<li>$1</li>');
        formatted = formatted.replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>');
        
        // Convert numbered lists (1., 2., etc.) to <ol><li>
        formatted = formatted.replace(/^\d+\. (.+)$/gm, '<li>$1</li>');
        
        // Convert line breaks to <br>
        formatted = formatted.replace(/\n\n/g, '<br><br>');
        formatted = formatted.replace(/\n/g, '<br>');
        
        // Convert [link](url) to <a>
        formatted = formatted.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank">$1</a>');
        
        return formatted;
    }

    showLoading() {
        const loadingId = 'loading-' + Date.now();
        const loadingDiv = document.createElement('div');
        loadingDiv.id = loadingId;
        loadingDiv.className = 'message message-assistant';
        loadingDiv.innerHTML = `
            <div class="message-loading">
                <div class="loading-spinner">
                    <div class="spinner-dot"></div>
                    <div class="spinner-dot"></div>
                    <div class="spinner-dot"></div>
                </div>
                <span class="loading-text">AI가 답변을 생성하고 있습니다...</span>
            </div>
        `;

        this.chatMessages.appendChild(loadingDiv);
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;

        return loadingId;
    }

    removeLoading(loadingId) {
        const loadingElement = document.getElementById(loadingId);
        if (loadingElement) {
            loadingElement.remove();
        }
    }
}

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', () => {
    window.llmChat = new LLMIntegration();
    console.log('💬 LLM Integration initialized');
    console.log('📌 현재 모드: 데모 모드 (API 키 미설정)');
    console.log('💡 사용 가능한 제공자: openai, claude, ollama');
});

