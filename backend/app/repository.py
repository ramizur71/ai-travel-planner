"""Saving and loading trips. SQLite, no ORM, ~40 lines."""
import json
import sqlite3
from datetime import datetime, timezone


class TripRepository:
    def __init__(self, db_path: str = "trips.db"):
        self.db_path = db_path
        with self._con() as c:
            c.execute("""CREATE TABLE IF NOT EXISTS trips (
                           id INTEGER PRIMARY KEY AUTOINCREMENT,
                           destination TEXT NOT NULL,
                           created_at TEXT NOT NULL,
                           payload TEXT NOT NULL)""")

    def _con(self):
        return sqlite3.connect(self.db_path)

    def save(self, destination: str, payload: dict) -> int:
        now = datetime.now(timezone.utc).isoformat(timespec="seconds")
        with self._con() as c:
            cur = c.execute(
                "INSERT INTO trips (destination, created_at, payload) VALUES (?,?,?)",
                (destination, now, json.dumps(payload)))
            return int(cur.lastrowid)

    def get(self, trip_id: int) -> dict | None:
        with self._con() as c:
            row = c.execute(
                "SELECT id, destination, created_at, payload FROM trips WHERE id=?",
                (trip_id,)).fetchone()
        if not row:
            return None
        return {"id": row[0], "destination": row[1],
                "created_at": row[2], "itinerary": json.loads(row[3])}

    def list_all(self) -> list[dict]:
        with self._con() as c:
            rows = c.execute(
                "SELECT id, destination, created_at FROM trips ORDER BY id DESC").fetchall()
        return [{"id": r[0], "destination": r[1], "created_at": r[2]} for r in rows]
