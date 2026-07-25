from google import genai
from google.genai import types
import os
from dotenv import load_dotenv

load_dotenv()
api_key = os.environ.get("GEMINI_API_KEY")

try:
    client = genai.Client(api_key=api_key)
    result = client.models.embed_content(
        model='gemini-embedding-2',
        contents="Hello",
        config=types.EmbedContentConfig(output_dimensionality=768)
    )
    print("Success:", len(result.embeddings[0].values))
except Exception as e:
    print("Error:", e)
