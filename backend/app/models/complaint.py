from typing import Optional
from pydantic import BaseModel, Field
import datetime
import uuid

class Complaint(BaseModel):
    id: str = Field(default_factory=lambda: f"COMP-{uuid.uuid4().hex[:6].upper()}")
    resident_id: str
    resident_name: str
    contractor_name: str
    location: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    image_url: Optional[str] = None
    description: str
    status: str = "OPEN"
    filed_at: str = Field(default_factory=lambda: datetime.datetime.now().isoformat())
    resolved: bool = False
    resolution_image_url: Optional[str] = None
    resolved_at: Optional[str] = None
    is_false: bool = False


