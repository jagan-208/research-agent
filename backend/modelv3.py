import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(
  base_url="https://openrouter.ai/api/v1",
  api_key=os.getenv("OPENROUTER_API_KEY")
)

def llm_hit(user_query):
    completion = client.chat.completions.create(
      model="nvidia/nemotron-3-super-120b-a12b:free",
      messages=[
          # In your JS example, there is only a user message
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
            
    return full_content
