"""
State Manager
Stores RAW METRICS (not text!) in memory
"""
import uuid
from datetime import datetime
from typing import Dict, Any, Optional


class StateManager:
    """Manages session state with raw metrics storage"""
    
    def __init__(self):
        self.sessions: Dict[str, Dict[str, Any]] = {}
    
    def create_session(self, metrics: Dict[str, Any]) -> str:
        """
        Create new session and store RAW metrics.
        Returns session_id.
        """
        session_id = str(uuid.uuid4())
        
        self.sessions[session_id] = {
            "metrics": metrics,  # ← RAW STRUCTURED DATA, NO TEXT!
            "chat_history": [],
            "created_at": datetime.now().isoformat(),
            "last_updated": datetime.now().isoformat()
        }
        
        return session_id
    
    def get_state(self, session_id: str) -> Optional[Dict[str, Any]]:
        """Retrieve session state with metrics"""
        return self.sessions.get(session_id)
    
    def get_metrics(self, session_id: str) -> Optional[Dict[str, Any]]:
        """Get just the metrics for a session"""
        state = self.get_state(session_id)
        return state["metrics"] if state else None
    
    def update_metrics(self, session_id: str, new_metrics: Dict[str, Any]):
        """Update metrics after data modifications"""
        if session_id in self.sessions:
            self.sessions[session_id]["metrics"].update(new_metrics)
            self.sessions[session_id]["last_updated"] = datetime.now().isoformat()
    
    def add_message(self, session_id: str, role: str, content: str, intent: Optional[str] = None):
        """Add message to chat history"""
        if session_id in self.sessions:
            message = {
                "role": role,
                "content": content,
                "timestamp": datetime.now().isoformat()
            }
            
            if intent:
                message["intent"] = intent
            
            self.sessions[session_id]["chat_history"].append(message)
            self.sessions[session_id]["last_updated"] = datetime.now().isoformat()
    
    def get_chat_history(self, session_id: str, limit: int = 50) -> list:
        """Get recent chat history"""
        state = self.get_state(session_id)
        if not state:
            return []
        
        history = state["chat_history"]
        return history[-limit:] if len(history) > limit else history
    
    def session_exists(self, session_id: str) -> bool:
        """Check if session exists"""
        return session_id in self.sessions
    
    def delete_session(self, session_id: str):
        """Delete a session"""
        if session_id in self.sessions:
            del self.sessions[session_id]
    
    def get_all_sessions(self) -> Dict[str, Dict]:
        """Get summary of all sessions"""
        return {
            sid: {
                "created_at": state["created_at"],
                "last_updated": state["last_updated"],
                "message_count": len(state["chat_history"]),
                "health_score": state["metrics"].get("health_score", 0)
            }
            for sid, state in self.sessions.items()
        }


# Global instance
state_manager = StateManager()
