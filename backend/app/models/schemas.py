from typing import Optional, List, Dict, Any
from pydantic import BaseModel, EmailStr, Field


class RegisterIn(BaseModel):
    name: str = Field(..., min_length=2)
    email: EmailStr
    password: str = Field(..., min_length=6)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class ComplaintIn(BaseModel):
    category: str
    area_id: Optional[str] = None
    location: str
    description: Optional[str] = ""


class SavedAreaIn(BaseModel):
    area_id: str


class ActionIn(BaseModel):
    action: str  # acknowledge | verify | record_action | close


class TelemetryEvent(BaseModel):
    event_type: str
    timestamp: str
    payload: Dict[str, Any]
