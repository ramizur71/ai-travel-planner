"""Turns a day-activity cost into the 5-category breakdown from the design."""
from ..schemas import Budget, BudgetItem

SPLIT = [
    ("Flights", 0.40),
    ("Hotels", 0.25),
    ("Food", 0.15),
    ("Local Transport", 0.10),
    ("Activities & Tickets", 0.10),
]


class BudgetService:
    def build(self, activity_cost: int, budget_max: int) -> Budget:
        # Day activities are roughly the "Activities" slice (10%),
        # so scale up to get the whole-trip estimate.
        total = int(round(activity_cost / SPLIT[-1][1] / 500) * 500)
        items = [
            BudgetItem(category=name, amount=int(total * ratio), percent=int(ratio * 100))
            for name, ratio in SPLIT
        ]
        total = sum(i.amount for i in items)
        ok = total <= budget_max
        msg = ("You're good to go! Your trip is within budget."
               if ok else
               "Estimated cost is above your budget. Try fewer days or cheaper stays.")
        return Budget(items=items, total=total, within_budget=ok, message=msg)
