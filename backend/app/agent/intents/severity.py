async def handle(message: str, metrics: dict):
    sev = metrics.get("severity", {})

    yield f"Health score: {metrics['health_score']}/100. "

    if sev.get("critical"):
        yield f"{len(sev['critical'])} critical issues detected."
    elif sev.get("moderate"):
        yield "Moderate issues present."
    else:
        yield "No severe issues detected."
