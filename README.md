# ChatEXAONE - AI 채팅 인터페이스

![ChatEXAONE Beta](https://img.shields.io/badge/ChatEXAONE-Beta-green)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![Commit](https://img.shields.io/badge/commit-cbf49e8-green)

한국어 AI 채팅 인터페이스 - 현대적이고 아름다운 디자인 + LLM 통합 🤖

## 🎨 특징

- **초록색 테마**: 강렬한 초록색 그라디언트 사이드바
- **크리스마스 테마**: 겨울 일러스트레이션과 눈 내리는 효과 (12월)
- **LLM 통합**: OpenAI, Claude, Ollama 지원
- **실시간 채팅**: 스트리밍 응답 지원
- **반응형 디자인**: 모바일, 태블릿, 데스크톱 모두 지원
- **부드러운 애니메이션**: 페이드인, 플로팅, 타이핑 애니메이션
- **다양한 기능**: 실종 리서치, 자료 검색, 코드 작성, 글쓰기 도움 등

## 🚀 빠른 시작

### 1. 기본 설치 및 실행

```bash
# 저장소 클론
cd exaone

# 의존성 설치
npm install

# 브라우저에서 열기 (데모 모드)
open index.html
```

### 2. LLM 연동하기

자세한 LLM 연동 방법은 **[LLM-INTEGRATION.md](./LLM-INTEGRATION.md)** 문서를 참고하세요!

#### 🎯 지원하는 LLM

- **OpenAI** (GPT-3.5, GPT-4)
- **Anthropic Claude** (Claude 3 Sonnet, Opus)
- **Ollama** (로컬 LLM - 무료!)

#### ⚡ 빠른 설정

```bash
# 1. 환경 변수 설정
cp env.example .env
# .env 파일에 API 키 입력

# 2. 프록시 서버 실행
npm run server

# 3. 다른 터미널에서 프론트엔드 열기
open index.html
```

## 📁 프로젝트 구조

```
exaone/
├── index.html              # 메인 HTML 파일
├── style.css               # 스타일시트
├── script.js               # 기본 JavaScript
├── llm-integration.js      # LLM 통합 로직 🤖
├── server.js               # 백엔드 프록시 서버
├── package.json            # 프로젝트 설정
├── env.example             # 환경 변수 예시
├── .gitignore              # Git 제외 파일
├── README.md               # 이 파일
└── LLM-INTEGRATION.md      # LLM 연동 가이드
```

## 🎯 주요 기능

### 사이드바
- Chat / Project 탭 전환
- 스레드 목록 관리
- 사용자 프로필 표시

### 채팅 영역
- 환영 메시지와 크리스마스 일러스트레이션
- 실시간 채팅 메시지
- 스트리밍 응답 (타이핑 효과)
- 타이핑 인디케이터

### 기능 카드
- 실종 리서치
- 자료 검색
- 코드 작성
- 글쓰기 도움
- 문서 분석
- 문서 비교
- 데이터 분석 (Update)

### 반응형 디자인
- **데스크톱**: 전체 레이아웃 (7열)
- **태블릿**: 4열 그리드
- **모바일**: 사이드바 토글, 2-3열 그리드

## 🎨 디자인 시스템

### 색상
- 메인 그린: `#10b981`
- 다크 그린: `#059669`
- 배경: `#f8f9fa` → `#e9ecef`
- 텍스트: `#2d3748`

### 타이포그래피
- 본문: 14-15px
- 제목: 20-28px
- 작은 텍스트: 12-13px

## 🤖 LLM 사용 예시

### 데모 모드 (API 키 불필요)

브라우저에서 바로 열면 데모 모드로 실행됩니다:

```bash
open index.html
```

### OpenAI 사용

```javascript
// llm-integration.js에서 설정
this.config = {
    provider: 'openai',
    model: 'gpt-3.5-turbo',
    stream: true
};
```

### Ollama (로컬, 무료)

```bash
# Ollama 설치
brew install ollama

# 모델 다운로드
ollama pull llama2

# 서버 실행
ollama serve
```

```javascript
// llm-integration.js에서 설정
this.config = {
    provider: 'ollama',
    model: 'llama2',
    stream: true
};
```

## 📱 브라우저 지원

- Chrome (최신)
- Firefox (최신)
- Safari (최신)
- Edge (최신)

## 🔧 커스터마이징

### 색상 변경
`style.css` 파일에서 사이드바 그라디언트를 수정하세요:

```css
.sidebar {
    background: linear-gradient(180deg, #10b981 0%, #059669 100%);
}
```

### LLM 제공자 변경
`llm-integration.js`에서 provider를 변경하세요:

```javascript
this.config.provider = 'openai'; // 또는 'claude', 'ollama'
```

## 🐛 문제 해결

자세한 문제 해결 방법은 [LLM-INTEGRATION.md](./LLM-INTEGRATION.md#-문제-해결)를 참고하세요.

## 📚 추가 문서

- **[LLM 통합 가이드](./LLM-INTEGRATION.md)** - 상세한 LLM 연동 방법
- **[API 문서](./LLM-INTEGRATION.md#-api-엔드포인트)** - 프록시 서버 API

## 📄 라이선스

MIT License

## 👥 대상 사용자

한국 중고등학생을 주요 타겟으로 하는 AI 채팅 서비스

---

**Version**: 1.0.0  
**Commit**: cbf49e8  
**Built with** ❤️ **for Korean students**

## 🎯 다음 단계

1. ✅ 웹사이트 실행 (`open index.html`)
2. 📖 [LLM-INTEGRATION.md](./LLM-INTEGRATION.md) 읽기
3. 🔑 API 키 설정 또는 Ollama 설치
4. 🚀 채팅 시작!


