"""=====================================================================
   THIS IS WHERE THE LLM GOES.
   =====================================================================

   `LLMProvider` is the interface. The rest of the app talks to this and
   nothing else, so adding a new AI model = adding one class here.

   Providers included:
     * MockProvider   -- offline, no key, always works (default)
     * GroqProvider   -- open-source models (Llama, GPT-OSS) on Groq  <-- USE THIS
     * AnthropicProvider -- Claude, if you ever want to compare

   Pick which one runs in deps.py (get_llm).
"""
import json
import re
from abc import ABC, abstractmethod


class LLMProvider(ABC):
    """The contract every AI model must satisfy: text in, text out."""

    @abstractmethod
    def generate(self, prompt: str) -> str:
        ...


# =====================================================================
# 1. MOCK -- offline, deterministic, free. Keeps the app demoable
#    even with no internet and no API key.
# =====================================================================
_MORNING = ["Old city heritage walk", "Sunrise viewpoint", "Central museum",
            "Fort and palace tour", "Local market browse", "Riverside cycling"]
_NOON = ["Lunch at a local favourite", "Street food trail", "Craft workshop",
         "Temple and gardens", "Boat ride", "Gallery hopping"]
_EVENING = ["Sunset point", "Night bazaar walk", "Rooftop dinner",
            "Cultural show", "Cafe crawl", "Lakeside stroll"]
_TITLES = ["Arrival & first impressions", "Landmarks day", "Culture & museums",
           "Day trip", "Food and markets", "Shopping & departure"]
_TIPS = ["Start early to beat the crowds.",
         "Carry cash for small vendors.",
         "Book tickets online to skip the queue.",
         "Keep the afternoon free for rest.",
         "Try the regional speciality today."]


class MockProvider(LLMProvider):
    def generate(self, prompt: str) -> str:
        match = re.search(r"(\d+)\s*day", prompt)
        days = int(match.group(1)) if match else 3
        plans = []
        for d in range(1, days + 1):
            i = (d - 1) % len(_MORNING)
            plans.append({
                "day": d,
                "title": _TITLES[i],
                "activities": [
                    {"time": "09:00 AM", "title": "Breakfast at hotel"},
                    {"time": "10:30 AM", "title": _MORNING[i]},
                    {"time": "01:00 PM", "title": _NOON[i]},
                    {"time": "04:30 PM", "title": "Free time / local cafe"},
                    {"time": "07:00 PM", "title": _EVENING[i]},
                ],
                "tip": _TIPS[(d - 1) % len(_TIPS)],
                "estimated_cost": 900 + 120 * i,
            })
        return json.dumps({"day_plans": plans})


# =====================================================================
# 2. GROQ -- open-source models, very fast, generous free tier.
#
#    Setup:  pip install groq
#            get a free key at https://console.groq.com/keys
#            put GROQ_API_KEY=gsk_... in backend/.env
#
#    Model IDs (checked against Groq's docs):
#      "llama-3.3-70b-versatile"  Meta Llama 3.3 70B  -- best quality here
#      "llama-3.1-8b-instant"     Meta Llama 3.1 8B   -- fastest, cheapest
#      "openai/gpt-oss-120b"      OpenAI GPT-OSS 120B -- open-weight, strong
#      "openai/gpt-oss-20b"       OpenAI GPT-OSS 20B  -- smaller sibling
#    Current list: https://console.groq.com/docs/models
# =====================================================================
class GroqProvider(LLMProvider):
    def __init__(self, api_key: str, model: str = "openai/gpt-oss-120b"):
        from groq import Groq  # imported here so the package stays optional
        self._client = Groq(api_key=api_key)
        self._model = model

    def generate(self, prompt: str) -> str:
        reply = self._client.chat.completions.create(
            model=self._model,
            messages=[
                {"role": "system",
                 "content": "You are an expert travel planner. "
                            "Always reply with valid JSON and nothing else."},
                {"role": "user", "content": prompt},
            ],
            temperature=0.7,
            max_tokens=4000,
            # JSON mode: Groq guarantees syntactically valid JSON back.
            # Requires the word "JSON" to appear in the prompt (it does).
            response_format={"type": "json_object"},
        )
        return reply.choices[0].message.content


# =====================================================================
# 3. ANTHROPIC -- optional, for comparing against a closed model.
#    pip install anthropic  +  ANTHROPIC_API_KEY
# =====================================================================
class AnthropicProvider(LLMProvider):
    def __init__(self, api_key: str, model: str = "claude-sonnet-4-6"):
        import anthropic  # imported here so the package stays optional
        self._client = anthropic.Anthropic(api_key=api_key)
        self._model = model

    def generate(self, prompt: str) -> str:
        reply = self._client.messages.create(
            model=self._model, max_tokens=2000,
            messages=[{"role": "user", "content": prompt}],
        )
        return "".join(b.text for b in reply.content if b.type == "text")
