# AI Agent - Quick Start Guide

## For Your Interview Tomorrow 🎯

### **Method 1: One-Click Start (Recommended)**

1. Double-click `START_APP.bat`
2. Wait for both windows to open (Backend + Frontend)
3. Open browser to `http://localhost:8081`
4. Upload your CSV file
5. Ask questions!

---

### **Method 2: Manual Start**

#### Terminal 1 - Backend:
```bash
cd backend
python -m uvicorn app.main:app --reload
```

#### Terminal 2 - Frontend:
```bash
npm run dev
```

#### Terminal 3 - Ollama (if using local LLM):
```bash
ollama serve
```

---

## Troubleshooting

### "Not Connected" Error
- **Check**: Is `http://localhost:8000` accessible? (Backend)
- **Check**: Is `http://localhost:8081` showing the UI? (Frontend)
- **Fix**: Restart both terminals

### Chat Not Responding
1. Open Browser Console (F12)
2. Look for WebSocket connection logs:
   - ✅ `WebSocket connected to session: <uuid>` = Good!
   - ❌ `WebSocket error` = Backend not reachable

3. Check backend terminal for errors

### CSV Upload Fails
- **File size**: Must be < 10MB
- **Format**: Must be `.csv` file
- **Try**: Use a sample dataset with 100-1000 rows

---

## Key URLs

| Service | URL |
|---------|-----|
| **Frontend (UI)** | `http://localhost:8081` |
| **Backend (API)** | `http://localhost:8000` |
| **API Docs** | `http://localhost:8000/docs` |

---

## Demo Flow for Interview

1. **Open app** → Show clean, modern UI
2. **Upload CSV** → "Let me show you the analysis pipeline"
3. **Point out features**:
   - Real-time streaming AI responses
   - Intent detection (shows what the AI is thinking)
   - Data quality issue detection
   - Interactive chat with context-aware answers
4. **Ask questions**:
   - "What should I fix first?"
   - "Why are there missing values?"
   - "What's the impact of these issues?"
5. **Show settings** → Click gear icon, show LLM configuration

---

## Tech Stack to Mention

**Frontend**: React + TypeScript + Vite + Tailwind CSS + Framer Motion
**Backend**: FastAPI + Python + WebSockets
**AI**: Ollama (local) or OpenAI GPT-4
**State Management**: React Context + WebSocket streaming
**Data Analysis**: Pandas + custom metrics engine

---

## Good Luck! 🍀

The app is production-ready. Just make sure both servers are running before you demo!
