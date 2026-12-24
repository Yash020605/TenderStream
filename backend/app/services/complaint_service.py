from typing import List
from app.models.complaint import Complaint

# In-memory storage for complaints
COMPLAINTS: List[Complaint] = []

class ComplaintService:
    @staticmethod
    def file_complaint(complaint: Complaint) -> Complaint:
        COMPLAINTS.insert(0, complaint)
        return complaint

    @staticmethod
    def get_all_complaints() -> List[Complaint]:
        return COMPLAINTS

    @staticmethod
    def resolve_complaint(complaint_id: str, image_url: str):
        import datetime
        for c in COMPLAINTS:
            if c.id == complaint_id:
                c.status = "RESOLVED"
                c.resolved = True
                c.resolution_image_url = image_url
                c.resolved_at = datetime.datetime.now().isoformat()
                return c
        return None

    @staticmethod
    def mark_false(complaint_id: str):
        for c in COMPLAINTS:
            if c.id == complaint_id:
                c.status = "FALSE_SPAM"
                c.is_false = True
                return c
        return None
