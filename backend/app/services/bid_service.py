from typing import List
from app.models.contractor_bid import ContractorBid

class BidService:
    BIDS: List[ContractorBid] = []

    @classmethod
    def submit_bid(cls, bid: ContractorBid) -> ContractorBid:
        cls.BIDS.append(bid)
        return bid

    @classmethod
    def get_all_bids(cls) -> List[ContractorBid]:
        return cls.BIDS

    @classmethod
    def allocate_bid(cls, bid_id: str, tender_ref: str) -> ContractorBid:
        allocated = None
        for b in cls.BIDS:
            if b.tender_ref == tender_ref:
                if b.id == bid_id:
                    b.status = "APPROVED"
                    allocated = b
                else:
                    b.status = "REJECTED"
        return allocated
