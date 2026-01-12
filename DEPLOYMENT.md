# ChatEXAONE - Deployment Guide

## 🚀 Render.com Deployment

### Build Command:
```bash
npm install
```

### Start Command:
```bash
node server.js
```

### Environment Variables to Set on Render:

1. `OPENAI_API_KEY` - Your OpenAI API key
2. `PORT` - 10000 (Render default, or leave blank)

---

## ⚙️ Configuration Steps for Render.com

### 1. Create New Web Service
- Go to https://render.com/
- Click "New +" → "Web Service"
- Connect your GitHub repository: `https://github.com/churryboy/exaone.git`

### 2. Configuration Settings

**Name**: `chatexaone` (or your preferred name)

**Region**: Choose closest to your users (e.g., Singapore for Korea)

**Branch**: `main`

**Root Directory**: (leave blank)

**Runtime**: `Node`

**Build Command**:
```
npm install
```

**Start Command**:
```
node server.js
```

**Plan**: Free (or paid for better performance)

### 3. Environment Variables

Click "Advanced" → "Add Environment Variable"

| Key | Value |
|-----|-------|
| `OPENAI_API_KEY` | `sk-proj-your-actual-key-here` |
| `PORT` | `10000` |
| `NODE_ENV` | `production` |

### 4. Deploy!

Click "Create Web Service" and wait for deployment to complete.

---

## 📝 Important Notes

### ⚠️ Security:
- **NEVER** commit API keys to GitHub
- Always use environment variables
- Keys are stored securely on Render

### 💰 Costs:
- **Render Free Tier**: $0/month (with limitations)
- **Starter**: $7/month (recommended)
- **OpenAI API**: Pay per use (~$0.05 per conversation)

### 🌐 Access Your App:
After deployment, Render will give you a URL like:
```
https://chatexaone.onrender.com
```

---

## 🔧 Alternative: Frontend-Only Deployment

If you want to use **frontend-only** (no backend), deploy to:

### Vercel/Netlify/GitHub Pages:
**Build Command**: (none, static site)
**Publish Directory**: `/` (root)
**Note**: Users need to enter their own API key

---

## 📦 Files Deployed:

```
/
├── index.html           # Main page
├── style.css           # Styles
├── script.js           # UI interactions
├── llm-integration.js  # LLM logic
├── server.js           # Backend (for Render)
├── package.json        # Dependencies
└── design/             # Images
```

---

## 🐛 Troubleshooting

### Error: "Module not found"
→ Make sure `npm install` runs in build command

### Error: "API key not set"
→ Check environment variables on Render dashboard

### App won't start
→ Check logs on Render dashboard for errors

---

## 📞 Support

For issues, check:
- Render logs: Dashboard → Logs tab
- OpenAI usage: https://platform.openai.com/usage

**Commit**: cbf49e8

