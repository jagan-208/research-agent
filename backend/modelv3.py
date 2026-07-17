import os
import time
import logging
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger("AgentActivityLogger")

client = OpenAI(
  base_url="https://openrouter.ai/api/v1",
  api_key=os.getenv("OPENROUTER_API_KEY"),
  max_retries=5,       # Let the SDK retry 429s up to 5 times
  timeout=120.0        # 2 min timeout for slow free models
)

def llm_hit(user_query, max_attempts=3):
    """Call LLM with manual retry logic on top of SDK retries."""
    last_error = None
    for attempt in range(1, max_attempts + 1):
        try:
            completion = client.chat.completions.create(
              model="nvidia/nemotron-3-super-120b-a12b:free",
              messages=[
                  {"role": "system", "content": "you are a helpful agent."},
                  {"role": "user", "content": user_query}
              ],
              stream=True
            )

            full_content = ""
            for chunk in completion:
                if not getattr(chunk, "choices", None):
                    continue
                if len(chunk.choices) == 0 or getattr(chunk.choices[0], "delta", None) is None:
                    continue
                delta = chunk.choices[0].delta

                if getattr(delta, "content", None) is not None:
                    full_content += delta.content

            if full_content.strip():
                return full_content

            # Empty response — retry
            logger.warning(f"[LLM] Empty response on attempt {attempt}/{max_attempts}")

        except Exception as e:
            last_error = e
            wait_time = 2 ** attempt  # exponential backoff: 2s, 4s, 8s
            logger.warning(f"[LLM] Attempt {attempt}/{max_attempts} failed: {str(e)}. Retrying in {wait_time}s...")
            time.sleep(wait_time)

    error_msg = f"LLM call failed after {max_attempts} attempts: {str(last_error)}"
    logger.error(f"[LLM] {error_msg}")
    raise RuntimeError(error_msg)
