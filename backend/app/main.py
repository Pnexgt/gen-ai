from fastapi import FastAPI, WebSocket, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.concurrency import run_in_threadpool
import os, shutil

from app.agent.analyzer import analyze_dataset
from app.agent.intent_detector import detect_intent, get_intent_description
from app.agent.reasoner import generate_response
from app.agent.state_manager import state_manager

app = FastAPI(title="DataAgent AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_headers=["*"],
    allow_methods=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    path = f"{UPLOAD_DIR}/{file.filename}"
    with open(path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    metrics = await run_in_threadpool(analyze_dataset, path)
    session_id = state_manager.create_session(metrics)

    os.remove(path)
    return {"session_id": session_id, "metrics": metrics}


@app.websocket("/chat/{session_id}")
async def chat(ws: WebSocket, session_id: str):
    await ws.accept()

    metrics = state_manager.get_metrics(session_id)
    if not metrics:
        await ws.send_json({"error": "Invalid session"})
        return

    while True:
        data = await ws.receive_json()
        message = data.get("message", "")

        intent = detect_intent(message)

        await ws.send_json({
            "type": "intent",
            "intent": intent,
            "description": get_intent_description(intent)
        })

        async for token in generate_response(intent, message, metrics):
            await ws.send_json({"type": "token", "content": token})

        await ws.send_json({"type": "complete"})
