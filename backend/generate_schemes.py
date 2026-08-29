import os
import asyncio
from google import genai
from dotenv import load_dotenv
import re

# Load Gemini API key from .env
load_dotenv()
api_key = os.getenv("GEMINI_API_KEY")
if not api_key:
    print("Error: GEMINI_API_KEY not found in .env file.")
    exit(1)

client = genai.Client(api_key=api_key)

# We will save extracted text here so the AI Chatbot can read it later
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data/raw_txt")
os.makedirs(OUTPUT_DIR, exist_ok=True)

# List of schemes you want to generate data for (add up to 200 names here!)
SCHEME_NAMES = [
    "Pradhan Mantri Matru Vandana Yojana",
    "Pradhan Mantri Vaya Vandana Yojana"
]

prompt_template = """
You are an expert on Indian Government Schemes.
Write a highly detailed, accurate, and comprehensive document about the following scheme: "{scheme_name}".

Include the following sections in your Markdown output:
# Scheme Name: {scheme_name}
## Overview
(What is it, which ministry, objectives)
## Eligibility
(Age limits, income ceilings, categories, states)
## Benefits
(Specific financial benefits, exact amounts, percentages)
## Required Documents
(List of all documents)
## How to Apply
(Step by step process)

Output purely the Markdown text without any preamble. Do not hallucinate details if you are unsure.
"""

async def generate_scheme(scheme_name):
    print(f"Generating details for: {scheme_name}...")
    try:
        response = client.models.generate_content(
            model='gemini-2.0-flash',
            contents=prompt_template.format(scheme_name=scheme_name),
        )
        
        markdown_text = response.text.strip()
        
        # Save to a text file
        safe_title = re.sub(r'[^a-zA-Z0-9]', '_', scheme_name)
        filename = f"{safe_title}.txt"
        filepath = os.path.join(OUTPUT_DIR, filename)
        
        with open(filepath, "w", encoding="utf-8") as f:
            f.write(markdown_text)
            
        print(f"[SUCCESS] Saved '{scheme_name}' ({len(markdown_text)} chars) to {filepath}")
    except Exception as e:
        print(f"[ERROR] Failed to generate content for {scheme_name}: {e}")

async def main():
    print("Starting AI Scheme Generator...")
    for name in SCHEME_NAMES:
        await generate_scheme(name)
        # Be polite to the API, wait 2 seconds between requests
        await asyncio.sleep(2)
        
    print("Generation complete!")

if __name__ == "__main__":
    asyncio.run(main())
