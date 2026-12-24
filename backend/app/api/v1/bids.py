from fastapi import APIRouter, HTTPException
from typing import List
from app.models.contractor_bid import ContractorBid
from app.services.bid_service import BidService

router = APIRouter()

@router.post("/", response_model=ContractorBid)
def submit_bid(bid: ContractorBid):
    return BidService.submit_bid(bid)

@router.get("/", response_model=List[ContractorBid])
def get_bids(contractor_id: str = None, tender_ref: str = None):
    bids = BidService.get_all_bids()
    if contractor_id:
        bids = [b for b in bids if b.contractor_id == contractor_id]
    if tender_ref:
        bids = [b for b in bids if b.tender_ref == tender_ref]
    return bids

@router.post("/{bid_id}/allocate")
def allocate_bid(bid_id: str, tender_ref: str):
    b = BidService.allocate_bid(bid_id, tender_ref)
    if not b:
        raise HTTPException(status_code=404, detail="Bid not found")
    return {"message": "Bid allocated", "bid": b}

@router.post("/evaluate/{tender_ref:path}")
def evaluate_dynamic_bids(tender_ref: str):
    from app.services.complaint_service import ComplaintService
    from app.api.v1.tenders import ACTIVE_TENDERS
    
    bids = [b for b in BidService.get_all_bids() if b.tender_ref == tender_ref]
    if not bids:
        return {"leaderboard": [], "executive_summary": "No bids submitted yet for this tender."}
    
    # Find the tender expected duration
    expected_duration = 12
    for t in ACTIVE_TENDERS.values():
        if t.tender_ref == tender_ref:
            expected_duration = t.expected_duration_months
            break
            
    min_cost = min([b.amount for b in bids])
    scored_bids = []
    for b in bids:
        ts = b.experience_years * 2.0
        ts += max(0, b.warranty_months - 12) * 0.5
        
        # Duration logic: bonus for shorter time, penalty for exceeding
        duration_diff = expected_duration - b.proposed_duration_months
        ts += duration_diff * 2.0
        
        complaints = [c for c in ComplaintService.get_all_complaints() if c.contractor_name == b.contractor_name]
        open_complaints = [c for c in complaints if not c.resolved]
        
        ts -= len(open_complaints) * 5.0
        ts += len([c for c in complaints if c.resolved]) * 1.0 # slight bonus for resolving
        
        ts = max(0, min(100, ts))
        fs = (min_cost / b.amount) * 100.0 if b.amount > 0 else 0
        composite = (ts * 0.7) + (fs * 0.3)
        
        scored_bids.append({
            "bid_id": b.id,
            "company_name": b.contractor_name,
            "technical_score_ts": ts,
            "financial_quote_inr": b.amount,
            "cost_buffer_inr": b.cost_buffer_inr,
            "duration_buffer_months": b.duration_buffer_months,
            "composite_score": composite,
            "rank": 0
        })
        
    scored_bids.sort(key=lambda x: x["composite_score"], reverse=True)
    for i, sb in enumerate(scored_bids):
        sb["rank"] = i + 1
        
    winner = scored_bids[0]["company_name"]
    return {
        "leaderboard": scored_bids,
        "executive_summary": f"Evaluation complete. Recommended awardee: {winner}."
    }

