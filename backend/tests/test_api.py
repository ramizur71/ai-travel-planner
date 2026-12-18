"""Proves the LLM can be swapped without touching app code."""
import json

from fastapi.testclient import TestClient

from app import deps
from app.llm import LLMProvider
from app.main import create_app
from app.services.budget import BudgetService
from app.services.itinerary import ItineraryService
from app.services.recommendations import RecommendationService

PAYLOAD = {"traveler_name": "Test", "origin": "Kolkata, India",
           "destination": "Delhi, India", "days": 2, "travelers": 2,
           "budget_min": 40000, "budget_max": 60000, "interests": ["Food"]}


class FakeLLM(LLMProvider):
    def generate(self, prompt: str) -> str:
        return json.dumps({"day_plans": [{
            "day": 1, "title": "Fake day",
            "activities": [{"time": "10:00 AM", "title": "Something"}],
            "tip": "A tip", "estimated_cost": 1000}]})


def test_health():
    assert TestClient(create_app()).get("/health").json() == {"status": "ok"}


def test_itinerary_endpoint_with_a_swapped_llm():
    app = create_app()
    app.dependency_overrides[deps.get_itinerary_service] = lambda: ItineraryService(
        FakeLLM(), BudgetService(), RecommendationService())
    body = TestClient(app).post("/api/itinerary", json=PAYLOAD).json()
    assert body["day_plans"][0]["title"] == "Fake day"
    assert body["budget"]["total"] > 0


def test_save_and_export_roundtrip(tmp_path):
    deps.get_repo.cache_clear()
    import os
    os.environ["TRIPS_DB"] = str(tmp_path / "test.db")
    client = TestClient(create_app())
    trip = client.post("/api/itinerary", json=PAYLOAD).json()
    trip_id = client.post("/api/trips", json=trip).json()["id"]
    markdown = client.get(f"/api/trips/{trip_id}/export").text
    assert "Delhi, India" in markdown and "Budget breakdown" in markdown
    deps.get_repo.cache_clear()


def test_rejects_invalid_day_count():
    resp = TestClient(create_app()).post("/api/itinerary", json={**PAYLOAD, "days": 99})
    assert resp.status_code == 422
