"""Data contracts shared by every layer.

Routers validate against these, services return them, the repository
stores them. One definition, no duplication.
"""
from pydantic import BaseModel, Field


class TripRequest(BaseModel):
    traveler_name: str = Field(default="Traveler")
    origin: str
    destination: str
    days: int = Field(ge=1, le=14)
    travelers: int = Field(default=2, ge=1, le=20)
    budget_min: int = Field(ge=0)
    budget_max: int = Field(gt=0)
    interests: list[str] = []


class Activity(BaseModel):
    time: str
    title: str


class DayPlan(BaseModel):
    day: int
    title: str
    activities: list[Activity]
    tip: str = ""
    estimated_cost: int = 0


class BudgetItem(BaseModel):
    category: str
    amount: int
    percent: int


class Budget(BaseModel):
    items: list[BudgetItem]
    total: int
    within_budget: bool
    message: str


class Hotel(BaseModel):
    name: str
    area: str
    rating: float
    price_per_night: int


class Attraction(BaseModel):
    name: str
    rating: float


class Itinerary(BaseModel):
    request: TripRequest
    day_plans: list[DayPlan]
    budget: Budget
    hotels: list[Hotel]
    attractions: list[Attraction]
    includes: list[str] = []
