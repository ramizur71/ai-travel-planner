from app.llm import MockProvider
from app.schemas import TripRequest
from app.services.budget import BudgetService
from app.services.itinerary import ItineraryService
from app.services.recommendations import RecommendationService


def service():
    return ItineraryService(MockProvider(), BudgetService(), RecommendationService())


def request(days=5):
    return TripRequest(traveler_name="Ramizur", origin="Kolkata, India",
                       destination="Delhi, India", days=days,
                       budget_min=40000, budget_max=60000, interests=["History"])


def test_generates_the_requested_number_of_days():
    trip = service().generate(request(days=5))
    assert len(trip.day_plans) == 5
    assert len(trip.day_plans[0].activities) >= 4


def test_budget_categories_add_up_to_total():
    trip = service().generate(request())
    assert trip.budget.total == sum(i.amount for i in trip.budget.items)
    assert len(trip.budget.items) == 5


def test_over_budget_is_flagged():
    budget = BudgetService().build(activity_cost=20000, budget_max=50000)
    assert budget.within_budget is False


def test_known_destination_uses_curated_hotels():
    trip = service().generate(request())
    assert trip.hotels[0].name == "The Lalit New Delhi"


def test_unknown_destination_falls_back_gracefully():
    req = request()
    req.destination = "Atlantis"
    trip = service().generate(req)
    assert len(trip.hotels) == 3


def test_parser_handles_markdown_fences():
    raw = '```json\n{"day_plans":[{"day":1,"title":"x","activities":[],"tip":"","estimated_cost":100}]}\n```'
    assert ItineraryService.parse(raw)[0].day == 1
