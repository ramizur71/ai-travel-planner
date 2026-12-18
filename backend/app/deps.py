"""Wiring. The ONLY file that decides which concrete classes get used.

>>> Want a different LLM? Change get_llm() below. That's the whole job. <<<
"""
import os
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv

from .llm import AnthropicProvider, GroqProvider, LLMProvider, MockProvider
from .repository import TripRepository
from .services.budget import BudgetService
from .services.export import ExportService
from .services.itinerary import ItineraryService
from .services.recommendations import RecommendationService

# Reads backend/.env so you don't have to export variables by hand.
load_dotenv(Path(__file__).resolve().parent.parent / ".env")


@lru_cache
def get_llm() -> LLMProvider:
    """====== SWITCH THE AI MODEL HERE ======

    Priority: Groq -> Anthropic -> offline mock.
    Whichever key is present in backend/.env wins.
    """
    groq_key = os.getenv("GROQ_API_KEY")
    if groq_key:
        # Change the model with GROQ_MODEL in .env, e.g. llama-3.1-8b-instant
        model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
        print(f"[llm] Using Groq: {model}")
        return GroqProvider(api_key=groq_key, model=model)

    anthropic_key = os.getenv("ANTHROPIC_API_KEY")
    if anthropic_key:
        print("[llm] Using Anthropic Claude")
        return AnthropicProvider(api_key=anthropic_key)

    print("[llm] No API key found -- using the offline MockProvider.")
    return MockProvider()
    # =======================================


@lru_cache
def get_repo() -> TripRepository:
    return TripRepository(os.getenv("TRIPS_DB", "trips.db"))


def get_itinerary_service() -> ItineraryService:
    return ItineraryService(llm=get_llm(), budget=BudgetService(),
                            recommender=RecommendationService())


def get_export_service() -> ExportService:
    return ExportService()
