# ChatEXAONE - LLM 통합 가이드 🤖

![ChatEXAONE Beta](https://img.shields.io/badge/ChatEXAONE-Beta-green)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Commit](https://img.shields.io/badge/commit-cbf49e8-green)

한국어 AI 채팅 인터페이스 with LLM Integration

---

## 🎯 LLM 연동 방법

ChatEXAONE는 다음 LLM 제공자들을 지원합니다:

1. **OpenAI** (GPT-3.5, GPT-4)
2. **Anthropic Claude** (Claude 3 Sonnet, Opus 등)
3. **Ollama** (로컬 LLM - Llama 2, Mistral 등)

---

## 🚀 빠른 시작

### 1️⃣ 의존성 설치

```bash
npm install
```

### 2️⃣ 데모 모드로 테스트 (API 키 불필요)

```bash
# 프론트엔드만 실행
open index.html
```

데모 모드에서는 실제 LLM 대신 미리 정의된 응답을 반환합니다.

### 3️⃣ 실제 LLM 사용하기

---

## 🔧 설정 방법

### 방법 1: 프론트엔드에서 직접 연동 (간단하지만 보안 취약 ⚠️)

`llm-integration.js` 파일을 수정하세요:

```javascript
this.config = {
    provider: 'openai', // 또는 'claude', 'ollama'
    apiKey: 'your-api-key-here', // ⚠️ 실제 사용 시 권장하지 않음
    model: 'gpt-3.5-turbo',
    temperature: 0.7,
    maxTokens: 1000,
    stream: true
};
```

**⚠️ 주의**: 프론트엔드에 API 키를 직접 입력하면 보안 위험이 있습니다!

---

### 방법 2: 백엔드 프록시 사용 (권장 ✅)

#### Step 1: 환경 변수 설정

```bash
# env.example을 복사하여 .env 파일 생성
cp env.example .env
```

`.env` 파일을 편집하고 실제 API 키를 입력하세요:

```env
OPENAI_API_KEY=sk-proj-...
OPENAI_MODEL=gpt-3.5-turbo

ANTHROPIC_API_KEY=sk-ant-...
CLAUDE_MODEL=claude-3-sonnet-20240229

PORT=3001
```

#### Step 2: 프록시 서버 실행

```bash
# 프록시 서버 실행
npm run server

# 또는 개발 모드 (자동 재시작)
npm run server:dev
```

서버가 `http://localhost:3001`에서 실행됩니다.

#### Step 3: 프론트엔드 설정 수정

`llm-integration.js`에서 백엔드 프록시를 사용하도록 수정:

```javascript
// OpenAI API 연동 (프록시 사용)
async getOpenAIResponse(userMessage, loadingId) {
    try {
        // 직접 OpenAI API 대신 프록시 서버 사용
        const response = await fetch('http://localhost:3001/api/openai/chat', {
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
        
        // ... 나머지 코드
    }
}
```

#### Step 4: 프론트엔드 실행

```bash
open index.html
```

---

## 🦙 Ollama (로컬 LLM) 사용하기

Ollama를 사용하면 인터넷 연결 없이 로컬에서 LLM을 실행할 수 있습니다!

### 설치

```bash
# macOS
brew install ollama

# Linux
curl https://ollama.ai/install.sh | sh

# Windows
# https://ollama.ai/download 에서 다운로드
```

### 모델 다운로드 및 실행

```bash
# Llama 2 모델 다운로드
ollama pull llama2

# 또는 다른 모델
ollama pull mistral
ollama pull codellama

# Ollama 서버 실행 (자동으로 http://localhost:11434에서 실행)
ollama serve
```

### 프론트엔드 설정

`llm-integration.js`에서:

```javascript
this.config = {
    provider: 'ollama',
    model: 'llama2', // 또는 'mistral', 'codellama'
    temperature: 0.7,
    maxTokens: 1000,
    stream: true
};
```

---

## 📋 API 엔드포인트

프록시 서버는 다음 엔드포인트를 제공합니다:

- `POST /api/openai/chat` - OpenAI API
- `POST /api/claude/chat` - Anthropic Claude API
- `POST /api/ollama/chat` - Ollama API
- `GET /health` - 헬스 체크

### 요청 형식

```json
{
  "messages": [
    { "role": "user", "content": "안녕하세요!" }
  ],
  "temperature": 0.7,
  "max_tokens": 1000,
  "stream": true
}
```

---

## 🎨 기능

### ✅ 구현된 기능

- ✨ 실시간 채팅 인터페이스
- 🔄 스트리밍 응답 지원
- 💬 대화 기록 관리
- 🎯 타이핑 인디케이터
- 📱 반응형 디자인
- 🔒 백엔드 프록시를 통한 보안
- 🦙 로컬 LLM 지원 (Ollama)

### 🎯 지원 모델

#### OpenAI
- `gpt-3.5-turbo` (빠르고 저렴)
- `gpt-4` (더 강력, 비쌈)
- `gpt-4-turbo-preview`

#### Anthropic Claude
- `claude-3-sonnet-20240229` (균형잡힌)
- `claude-3-opus-20240229` (가장 강력)
- `claude-3-haiku-20240307` (가장 빠름)

#### Ollama (로컬)
- `llama2`
- `mistral`
- `codellama`
- `phi`
- 기타 Ollama 지원 모델

---

## 💰 비용 안내

### OpenAI 가격 (2024년 기준)
- GPT-3.5 Turbo: $0.50 / 1M 토큰 (입력)
- GPT-4: $30.00 / 1M 토큰 (입력)

### Anthropic Claude 가격
- Claude 3 Haiku: $0.25 / 1M 토큰
- Claude 3 Sonnet: $3.00 / 1M 토큰
- Claude 3 Opus: $15.00 / 1M 토큰

### Ollama (로컬)
- **완전 무료!** 🎉
- 인터넷 연결 불필요
- 개인정보 보호

---

## 🔒 보안 모범 사례

1. **절대 프론트엔드에 API 키를 직접 넣지 마세요**
2. `.env` 파일을 `.gitignore`에 추가하세요
3. 백엔드 프록시 서버를 사용하세요
4. HTTPS를 사용하세요 (프로덕션)
5. Rate Limiting을 구현하세요
6. API 키 권한을 최소화하세요

---

## 🐛 문제 해결

### "API 키가 설정되지 않았습니다" 오류

→ `.env` 파일에 API 키를 올바르게 입력했는지 확인하세요.

### "Ollama 서버에 연결할 수 없습니다" 오류

→ Ollama가 실행 중인지 확인하세요:
```bash
ollama serve
```

### CORS 오류

→ 프록시 서버가 올바르게 실행되고 있는지 확인하세요.

### 스트리밍이 작동하지 않음

→ `stream: true` 설정이 되어 있는지 확인하세요.

---

## 📚 추가 리소스

- [OpenAI API 문서](https://platform.openai.com/docs)
- [Anthropic Claude 문서](https://docs.anthropic.com/)
- [Ollama 문서](https://ollama.ai/)

---

## 🤝 기여

이슈나 Pull Request를 환영합니다!

---

## 📄 라이선스

MIT License

---

**Version**: 1.0.0  
**Commit**: cbf49e8  
**Built with** ❤️ **for Korean students**

🎯 주요 대상: 한국 중고등학생




