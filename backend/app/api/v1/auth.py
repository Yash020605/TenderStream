from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import uuid
from typing import Dict, Any, Optional

router = APIRouter()

# In-memory users store. Keys are username or user_id
USERS_DB = {}

class AuthRequest(BaseModel):
    username: str
    password: str
    role: Optional[str] = None  # Needed for signup

class AuthResponse(BaseModel):
    user_id: str
    username: str
    role: str
    token: str

@router.post("/signup", response_model=AuthResponse)
def signup(req: AuthRequest):
    if not req.role:
        raise HTTPException(status_code=400, detail="Role is required for signup")
    
    # Check if username exists
    for u in USERS_DB.values():
        if u['username'] == req.username:
            raise HTTPException(status_code=400, detail="Username already exists")
    
    # Generate role-specific ID
    prefix = ""
    if req.role == "officer":
        prefix = "OFF-"
    elif req.role == "contractor":
        prefix = "CON-"
    elif req.role == "resident":
        prefix = "RES-"
    else:
        prefix = "USR-"
        
    user_id = f"{prefix}{uuid.uuid4().hex[:6].upper()}"
    
    new_user = {
        "user_id": user_id,
        "username": req.username,
        "password": req.password, # storing plaintext for prototype
        "role": req.role
    }
    
    USERS_DB[user_id] = new_user
    
    return AuthResponse(
        user_id=new_user["user_id"],
        username=new_user["username"],
        role=new_user["role"],
        token=new_user["user_id"] # Mock token
    )

@router.post("/login", response_model=AuthResponse)
def login(req: AuthRequest):
    # Support login by username or by the ID (e.g. OFF-123456)
    for u in USERS_DB.values():
        if (u['username'] == req.username or u['user_id'] == req.username) and u['password'] == req.password:
            return AuthResponse(
                user_id=u["user_id"],
                username=u["username"],
                role=u["role"],
                token=u["user_id"]
            )
    raise HTTPException(status_code=401, detail="Invalid credentials")

@router.get("/user/{user_id}")
def get_user(user_id: str):
    if user_id not in USERS_DB:
        raise HTTPException(status_code=404, detail="User not found")
    
    user = USERS_DB[user_id]
    
    # Check if this resident has > 5 false complaints
    from app.services.complaint_service import ComplaintService
    false_complaints_count = 0
    for c in ComplaintService.get_all_complaints():
        if c.resident_id == user_id and getattr(c, 'is_false', False) == True:
            false_complaints_count += 1
            
    return {
        "user_id": user["user_id"],
        "username": user["username"],
        "role": user["role"],
        "is_flagged": false_complaints_count > 5,
        "false_complaints_count": false_complaints_count
    }
