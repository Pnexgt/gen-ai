"""
Reasoning Engine
ALWAYS responds
NO silent failures
"""

from typing import Dict, Any, AsyncGenerator
from .validator import QueryValidator
from .intents import priority, fix, severity, general


async def generate_response(
    intent: str,
    message: str,
    metrics: Dict[str, Any]
) -> AsyncGenerator[str, None]:

    validator = QueryValidator(metrics)
    is_valid, reason = validator.validate(intent)

    # 🚨 HARD GUARANTEE: NEVER SILENT
    if not is_valid:
        yield (
            f"ℹ️ I checked your dataset and {reason}. "
            "Your data is already in good condition."
        )
        return

    # Route intent
    try:
        # Route intent
        if intent == "PRIORITY":
            async for token in priority.handle(message, metrics):
                yield token

        elif intent == "FIX":
            async for token in fix.handle(message, metrics):
                yield token

        elif intent == "SEVERITY":
            async for token in severity.handle(message, metrics):
                yield token

        else:
            async for token in general.handle(message, metrics):
                yield token
    except Exception as e:
        yield f"⚠️ I encountered an error while processing '{intent}': {str(e)}. "
        yield "Please try rephrasing your question."
