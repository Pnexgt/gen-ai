"""
General GPT Handler
FAST + SAFE
"""

import os
import asyncio
from typing import Dict, Any, AsyncGenerator
from openai import AsyncOpenAI

# Graceful client initialization
api_key = os.getenv("OPENAI_API_KEY")
client = AsyncOpenAI(api_key=api_key) if api_key else None


async def handle(message: str, metrics: Dict[str, Any]) -> AsyncGenerator[str, None]:
    if not client:
        yield (
            "⚠️ **OpenAI API Key Missing**: I cannot answer general questions accurately without it. "
            "Please add `OPENAI_API_KEY` to your environment variables.\n\n"
            "However, I can still help you with:\n"
            "- **Fixing issues** (Try 'What should I fix?')\n"
            "- **Prioritizing tasks** (Try 'What is the priority?')\n"
            "- **Severity checks** (Try 'How severe is this?')"
        )
        return

    prompt = f"""
You are DataDoctor AI.

Dataset:
- Rows: {metrics["rows"]}
- Columns: {metrics["columns"]}
- Missing values: {sum(metrics.get("missing", {}).values())}
- Duplicates: {metrics.get("duplicates", 0)}
- Health score: {metrics["health_score"]}/100
- Severity: {metrics.get("severity")}

User question: {message}

Answer clearly and directly.
"""

    try:
        stream = await asyncio.wait_for(
            client.chat.completions.create(
                model="gpt-4",
                messages=[{"role": "user", "content": prompt}],
                stream=True,
                max_tokens=300,
                temperature=0.4,
            ),
            timeout=6.0
        )

        async for chunk in stream:
            if chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content

    except Exception:
        yield (
            "⚠️ I'm under heavy load right now. "
            "Based on your data, focus on fixing missing values first."
        )
