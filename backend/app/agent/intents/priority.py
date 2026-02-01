async def handle(message: str, metrics: dict):
    severity = metrics.get("severity", {})

    if severity.get("critical"):
        yield "🚨 Fix critical issues first. "
        yield f"There are {len(severity['critical'])} critical problems."
    elif severity.get("moderate"):
        yield "⚠️ Fix moderate issues next. "
    else:
        yield "✅ No urgent issues detected."
