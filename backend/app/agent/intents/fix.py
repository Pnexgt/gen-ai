async def handle(message: str, metrics: dict):
    duplicates = metrics.get("duplicates", 0)
    missing = metrics.get("missing", {})

    if duplicates > 0:
        yield f"Remove {duplicates} duplicate rows to improve accuracy."
        return

    if missing:
        col = list(missing.keys())[0]
        yield f"Column '{col}' has missing values. "
        yield "You can fill using mean / median / mode."
        return

    yield "No fixes required. Dataset is clean."
