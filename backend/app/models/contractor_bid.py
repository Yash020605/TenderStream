from pydantic import BaseModel, Field
import uuid
from typing import Optional
import datetime

class ContractorBid(BaseModel):
    id: str = Field(default_factory=lambda: f"BID-{uuid.uuid4().hex[:6].upper()}")
    tender_ref: str
    contractor_id: str
    contractor_name: str
    amount: float
    cost_buffer_inr: float = 0.0
    experience_years: float
    warranty_months: int
    proposed_duration_months: int = 12
    duration_buffer_months: int = 0
    status: str = "SUBMITTED" # SUBMITTED, APPROVED, REJECTED
    submitted_at: str = Field(default_factory=lambda: datetime.datetime.now().isoformat())
