"""HTTP endpoints. Validate, delegate, return. No business logic here."""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import PlainTextResponse

from ..deps import get_export_service, get_itinerary_service, get_repo
from ..repository import TripRepository
from ..schemas import Itinerary, TripRequest
from ..services.export import ExportService
from ..services.itinerary import ItineraryService

router = APIRouter(prefix="/api", tags=["trips"])


@router.post("/itinerary", response_model=Itinerary)
def create_itinerary(req: TripRequest,
                     svc: ItineraryService = Depends(get_itinerary_service)):
    return svc.generate(req)


@router.post("/trips")
def save_trip(trip: Itinerary, repo: TripRepository = Depends(get_repo)):
    return {"id": repo.save(trip.request.destination, trip.model_dump())}


@router.get("/trips")
def list_trips(repo: TripRepository = Depends(get_repo)):
    return repo.list_all()


@router.get("/trips/{trip_id}")
def get_trip(trip_id: int, repo: TripRepository = Depends(get_repo)):
    trip = repo.get(trip_id)
    if not trip:
        raise HTTPException(404, "Trip not found")
    return trip


@router.get("/trips/{trip_id}/export", response_class=PlainTextResponse)
def export_trip(trip_id: int,
                repo: TripRepository = Depends(get_repo),
                exporter: ExportService = Depends(get_export_service)):
    trip = repo.get(trip_id)
    if not trip:
        raise HTTPException(404, "Trip not found")
    return exporter.to_markdown(Itinerary(**trip["itinerary"]))
