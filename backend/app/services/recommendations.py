"""Hotel and attraction suggestions.

Reads from a small curated dataset. Swapping in a live hotels API later
means replacing this one class -- nothing else knows the difference.
"""
from ..schemas import Attraction, Hotel

DATA = {
    "delhi": {
        "hotels": [("The Lalit New Delhi", "Connaught Place", 4.6, 8000),
                   ("Radisson Blu Plaza", "Mahipalpur", 4.4, 7000),
                   ("Bloomrooms @ Janpath", "Janpath", 4.2, 5500)],
        "attractions": [("India Gate", 4.6), ("Red Fort", 4.5),
                        ("Qutub Minar", 4.5), ("Lotus Temple", 4.4)],
    },
    "jaipur": {
        "hotels": [("Trident Jaipur", "Amber Fort Road", 4.6, 7500),
                   ("Alsisar Haveli", "Sansar Chandra Road", 4.4, 5000),
                   ("Zostel Jaipur", "MI Road", 4.3, 1200)],
        "attractions": [("Amber Fort", 4.7), ("Hawa Mahal", 4.5),
                        ("City Palace", 4.5), ("Nahargarh Fort", 4.5)],
    },
    "bali": {
        "hotels": [("Alaya Resort Ubud", "Ubud", 4.7, 7200),
                   ("The Kayon Resort", "Ubud", 4.6, 6500),
                   ("Element by Westin", "Ubud", 4.5, 6100)],
        "attractions": [("Tegallalang Rice Terrace", 4.6), ("Tanah Lot Temple", 4.5),
                        ("Uluwatu Temple", 4.6), ("Nusa Penida Island", 4.7)],
    },
    "goa": {
        "hotels": [("Taj Fort Aguada", "Candolim", 4.6, 9000),
                   ("Novotel Goa Resort", "Candolim", 4.4, 6000),
                   ("The Hosteller Goa", "Anjuna", 4.2, 1500)],
        "attractions": [("Baga Beach", 4.4), ("Basilica of Bom Jesus", 4.6),
                        ("Dudhsagar Falls", 4.7), ("Fort Aguada", 4.5)],
    },
}

FALLBACK = {
    "hotels": [("City Centre Heritage Hotel", "Downtown", 4.4, 6000),
               ("Comfort Stay Inn", "Old town", 4.2, 3500),
               ("Backpacker's Nest", "Market district", 4.0, 1200)],
    "attractions": [("Old town quarter", 4.5), ("Main heritage site", 4.5),
                    ("Central market", 4.3), ("Sunset viewpoint", 4.4)],
}


class RecommendationService:
    def _rows(self, destination: str) -> dict:
        key = destination.split(",")[0].strip().lower()
        return DATA.get(key, FALLBACK)

    def hotels(self, destination: str) -> list[Hotel]:
        return [Hotel(name=n, area=a, rating=r, price_per_night=p)
                for n, a, r, p in self._rows(destination)["hotels"]]

    def attractions(self, destination: str) -> list[Attraction]:
        return [Attraction(name=n, rating=r)
                for n, r in self._rows(destination)["attractions"]]
