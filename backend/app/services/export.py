"""Turns an itinerary into a downloadable Markdown file.

Upgrade path for the graphics phase: render the same content through an
HTML template with WeasyPrint to produce the styled PDF.
"""
from ..schemas import Itinerary


class ExportService:
    def to_markdown(self, t: Itinerary) -> str:
        r = t.request
        out = [f"# {r.destination} — {r.days}-day trip itinerary", "",
               f"**Traveler:** {r.traveler_name}  ",
               f"**Starting point:** {r.origin}  ",
               f"**Budget range:** INR {r.budget_min:,} – {r.budget_max:,}", "",
               "## Day-wise itinerary"]
        for d in t.day_plans:
            out += ["", f"### Day {d.day}: {d.title}", ""]
            out += [f"- **{a.time}** — {a.title}" for a in d.activities]
            if d.tip:
                out += ["", f"> Tip: {d.tip}"]
        out += ["", "## Budget breakdown", "",
                "| Category | Amount | Share |", "|---|---|---|"]
        out += [f"| {i.category} | INR {i.amount:,} | {i.percent}% |" for i in t.budget.items]
        out += [f"| **Total** | **INR {t.budget.total:,}** | |", "", t.budget.message,
                "", "## Hotel suggestions", ""]
        out += [f"- **{h.name}** ({h.area}) — {h.rating}/5 — INR {h.price_per_night:,}/night"
                for h in t.hotels]
        out += ["", "## Top attractions", ""]
        out += [f"- {a.name} — {a.rating}/5" for a in t.attractions]
        return "\n".join(out)
