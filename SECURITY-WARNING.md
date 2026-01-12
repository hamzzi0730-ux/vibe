# ⚠️ API 키 보안 경고

## 🚨 즉시 조치 필요!

채팅에 **두 개의 API 키**가 노출되었습니다. 다음 단계를 **즉시** 따르세요:

### 1. OpenAI API 키 삭제 및 재발급

1. https://platform.openai.com/api-keys 접속
2. 현재 키 찾기: `sk-proj-Hi2v...T7HsA`
3. **"Revoke"** 버튼 클릭하여 삭제
4. 새 API 키 생성

### 2. Anthropic API 키 삭제 및 재발급

1. https://console.anthropic.com/settings/keys 접속
2. 현재 키 찾기: `sk-ant-api03-TekO...v2wAA`
3. **"Delete"** 버튼 클릭하여 삭제
4. 새 API 키 생성

### 2. 새 키를 안전하게 저장

#### 방법 1: 환경 변수 사용 (권장)

```bash
# .env 파일 생성
echo "OPENAI_API_KEY=새로운_키_여기_입력" > .env
```

그리고 `llm-integration.js`에서:
```javascript
apiKey: '', // 비워두고
```

프록시 서버 사용:
```bash
npm run server
```

#### 방법 2: 프론트엔드에 직접 (테스트 전용)

`llm-integration.js`에만 입력하되:
- **절대 Git에 커밋하지 마세요**
- **절대 공유하지 마세요**
- **테스트 후 즉시 삭제하세요**

### 3. .gitignore 확인

`.gitignore` 파일에 다음이 포함되어 있는지 확인:
```
.env
.env.local
```

### 4. Git 히스토리에서 제거 (이미 커밋한 경우)

```bash
# 파일 제거 후 재커밋
git rm --cached llm-integration.js
# 또는 전체 히스토리 정리 (주의!)
```

---

## 📚 올바른 API 키 관리

### ✅ 해야 할 것:
- 환경 변수 사용
- 백엔드 프록시 사용
- .gitignore에 .env 추가
- 정기적으로 키 갱신

### ❌ 하지 말아야 할 것:
- 코드에 직접 입력
- 채팅/이메일로 공유
- Git에 커밋
- 스크린샷 공유

---

## 🔗 유용한 링크

- [OpenAI API Keys](https://platform.openai.com/api-keys)
- [API 사용량 확인](https://platform.openai.com/usage)
- [보안 모범 사례](https://platform.openai.com/docs/guides/safety-best-practices)

---

**이 파일은 보안 경고용입니다. 읽은 후 조치를 취하세요!**

