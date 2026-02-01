"""
Intent Detector
"""

def detect_intent(message: str) -> str:
    msg = message.lower()

    if any(w in msg for w in ["fix", "remove", "add", "fill", "update"]):
        return "FIX"

    if any(w in msg for w in ["first", "priority", "start"]):
        return "PRIORITY"

    if any(w in msg for w in ["critical", "severity", "serious"]):
        return "SEVERITY"

    if any(w in msg for w in ["impact", "affect", "happen"]):
        return "IMPACT"

    return "GENERAL"


def get_intent_description(intent: str) -> str:
    return {
        "FIX": "Fix recommendation",
        "PRIORITY": "Fix priority",
        "SEVERITY": "Severity analysis",
        "IMPACT": "Impact explanation",
        "GENERAL": "General question",
    }.get(intent, "General")
