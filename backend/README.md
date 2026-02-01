# Real-Time AI Assistant Backend

This backend provides real-time WebSocket streaming for the DataAgent AI frontend.

## Setup

1. **Install dependencies**:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Add API Key**:
   - Open `.env` file
   - Replace `your_api_key_here` with your actual Google Gemini API key
   - Get key from: https://makersuite.google.com/app/apikey

3. **Run server**:
   ```bash
   python -m uvicorn app.main:app --reload
   ```

Server will start at: **http://localhost:8000**

## Architecture

```
User uploads CSV
    ↓
Frontend analyzes data (existing logic)
    ↓
Backend stores RAW METRICS
    ↓
User asks question
    ↓
Backend: Intent Detection → Reasoning → Stream Response
    ↓
Frontend displays streaming message
```

## Endpoints

- `POST /analyze` - Upload CSV and get raw metrics
- `WebSocket /chat/{session_id}` - Real-time chat with streaming

## Intent Types

- **PRIORITY** - "What should I fix first?"
- **FIX** - "Fix it", "Remove duplicates"
- **SEVERITY** - "What's the severity?"
- **QUESTION** - General questions
- **GENERAL** - Fallback

All responses are generated dynamically from stored metrics!
