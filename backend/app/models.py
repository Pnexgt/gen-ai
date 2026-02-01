"""
Pydantic Models for Request/Response validation
"""
from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime


class Message(BaseModel):
    """Chat message model"""
    role: str  # "user" or "assistant"
    content: str
    timestamp: Optional[str] = None
    intent: Optional[str] = None


class AnalysisResponse(BaseModel):
    """Response from dataset analysis"""
    session_id: str
    metrics: Dict[str, Any]
    health_score: int


class ChatMessage(BaseModel):
    """Incoming chat message"""
    message: str
    session_id: str


class StreamToken(BaseModel):
    """Streaming response token"""
    type: str  # "token", "intent", "complete"
    content: Optional[str] = None
    intent: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
