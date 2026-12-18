# Design notes (for the project report)

## Architecture

```
React (browser)
    |  fetch, JSON
FastAPI routers          validate input, return responses
    |
Services                 all business logic
    |
LLMProvider (interface)  <-- services depend on this, never on a real model
    |
MockProvider / AnthropicProvider / any future model
```

`deps.py` is the composition root: the single file that picks concrete
classes. Everything else receives them through FastAPI's `Depends()`.

## SOLID mapping

| Principle | Where to point in the code |
|---|---|
| Single responsibility | `budget.py` does money, `itinerary.py` does prompting, `export.py` does formatting, `repository.py` does storage |
| Open/closed | New AI model = new class in `llm.py`. No existing file is edited |
| Liskov substitution | `MockProvider`, `AnthropicProvider` and the test's `FakeLLM` are interchangeable anywhere `LLMProvider` is expected |
| Interface segregation | `LLMProvider` has exactly one method; the repository has only the three it needs |
| Dependency inversion | Services take an `LLMProvider` in their constructor; `test_api.py` injects a fake to prove it |

## Request flow (for the sequence diagram)

1. React `App.jsx` → `api.generateItinerary(form)`
2. `POST /api/itinerary` → Pydantic validates `TripRequest`
3. `ItineraryService.build_prompt()` → `LLMProvider.generate()`
4. `ItineraryService.parse()` → list of `DayPlan`
5. `BudgetService.build()` → 5-category breakdown
6. `RecommendationService` → hotels + attractions
7. `Itinerary` returned as JSON → React renders steps 1–5

## Diagrams to draw for the report

- Component diagram: the layer stack above
- Class diagram: `LLMProvider` hierarchy and the four services
- Sequence diagram: the 7-step flow above
- ER diagram: the single `trips` table in `repository.py`

## Known simplifications (state these honestly in the report)

- Hotel prices come from a curated dataset, not a live booking API.
  The `RecommendationService` boundary exists so this can be swapped later.
- Export is Markdown; the styled PDF is the planned next iteration.
- Destination images are gradient placeholders pending an image API.
