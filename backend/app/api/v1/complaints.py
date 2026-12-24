from fastapi import APIRouter, HTTPException
from typing import List
from pydantic import BaseModel
from app.models.complaint import Complaint
from app.services.complaint_service import ComplaintService

router = APIRouter()

@router.post("/", response_model=Complaint)
def file_complaint(complaint: Complaint):
    return ComplaintService.file_complaint(complaint)

@router.get("/", response_model=List[Complaint])
def get_complaints(contractor_name: str = None, resident_id: str = None):
    complaints = ComplaintService.get_all_complaints()
    if contractor_name:
        complaints = [c for c in complaints if c.contractor_name == contractor_name]
    if resident_id:
        complaints = [c for c in complaints if c.resident_id == resident_id]
    return complaints

class ResolveRequest(BaseModel):
    resolution_image_url: str

@router.post("/{complaint_id}/resolve", response_model=Complaint)
def resolve_complaint(complaint_id: str, req: ResolveRequest):
    c = ComplaintService.resolve_complaint(complaint_id, req.resolution_image_url)
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return c

@router.post("/{complaint_id}/mark_false", response_model=Complaint)
def mark_false_complaint(complaint_id: str):
    c = ComplaintService.mark_false(complaint_id)
    if not c:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return c
