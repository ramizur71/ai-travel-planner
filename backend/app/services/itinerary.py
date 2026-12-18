"""Builds the prompt, calls the LLM, parses the answer, assembles the trip.

This class never imports a concrete AI model -- only the LLMProvider
interface -- which is why it can be tested with a fake in one line.
"""
import json

from ..llm import LLMProvider
from ..schemas import DayPlan, Itinerary, TripRequest
from .budget import BudgetService
from .recommendations import RecommendationService

PROMPT = """You are an expert travel planner.
Plan a trip from {origin} to {destination} lasting {days} days for {travelers} traveller(s).
Interests: {interests}.
Total budget: INR {budget_min} to INR {budget_max}.

Reply with ONLY valid JSON, no markdown fences, in exactly this shape:
{{"day_plans": [
  {{"day": 1,
    "title": "Arrival & Old Delhi Exploration",
    "activities": [{{"time": "10:00 AM", "title": "Arrive and check in"}}],
    "tip": "One practical tip for this day.",
    "estimated_cost": 1200}}
]}}

Give 4 to 6 activities per day with realistic times.
"estimated_cost" is that day's activity and food cost in INR only.
"""


class ItineraryService:
    def __init__(self, llm: LLMProvider, budget: BudgetService,
                 recommender: RecommendationService):
        self.llm = llm
        self.budget = budget
        self.recommender = recommender

    def build_prompt(self, req: TripRequest) -> str:
        return PROMPT.format(
            origin=req.origin, destination=req.destination, days=req.days,
            travelers=req.travelers,
            interests=", ".join(req.interests) or "general sightseeing",
            budget_min=req.budget_min, budget_max=req.budget_max,
        )

    @staticmethod
    def parse(raw: str) -> list[DayPlan]:
        text = raw.strip()
        if text.startswith("```"):                    # strip markdown fences
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        return [DayPlan(**d) for d in json.loads(text)["day_plans"]]

    def generate(self, req: TripRequest) -> Itinerary:
        day_plans = self.parse(self.llm.generate(self.build_prompt(req)))
        activity_cost = sum(d.estimated_cost for d in day_plans)
        return Itinerary(
            request=req,
            day_plans=day_plans,
            budget=self.budget.build(activity_cost, req.budget_max),
            hotels=self.recommender.hotels(req.destination),
            attractions=self.recommender.attractions(req.destination),
            includes=[
                f"Round trip flights from {req.origin.split(',')[0]}",
                f"{max(req.days - 1, 1)} nights accommodation with breakfast",
                "Daily itinerary with top attractions",
                "Local transport recommendations",
                "Food & activity suggestions",
            ],
        )
