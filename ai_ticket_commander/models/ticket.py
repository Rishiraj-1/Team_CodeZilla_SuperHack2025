"""
Ticket data models for Firestore and API.
"""

from datetime import datetime
from typing import Optional, List, Literal
from pydantic import BaseModel, Field


class ActionLog(BaseModel):
    """Action log entry for audit trail."""
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    actor: str = Field(..., description="Who performed the action (AI, Human, System)")
    step: str = Field(..., description="Action step name")
    result: str = Field(..., description="Result of the action (success, failure, skipped)")
    details: Optional[str] = Field(None, description="Additional details")


class TicketBase(BaseModel):
    """Base ticket model."""
    summary: str = Field(..., description="Ticket summary/title", max_length=200)
    description: str = Field(..., description="Full ticket description")
    priority: Literal["low", "medium", "high", "urgent"] = Field(default="medium")


class TicketCreate(TicketBase):
    """Model for creating a new ticket."""
    pass


class TicketUpdate(BaseModel):
    """Model for updating a ticket."""
    summary: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[Literal["low", "medium", "high", "urgent"]] = None
    detected_intent: Optional[str] = None
    detection_confidence: Optional[float] = Field(None, ge=0.0, le=1.0)
    action: Optional[Literal["auto_resolve", "route", "escalate"]] = None
    action_status: Optional[Literal["pending", "in_progress", "success", "failure"]] = None
    resolution_notes: Optional[str] = None


class Ticket(TicketBase):
    """Complete ticket model as stored in Firestore."""
    id: str = Field(..., description="Ticket ID")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    detected_intent: Optional[str] = Field(None, description="AI-detected intent")
    detection_confidence: Optional[float] = Field(None, ge=0.0, le=1.0, description="Confidence score")
    action: Optional[Literal["auto_resolve", "route", "escalate"]] = Field(None, description="Decision action")
    action_status: Optional[Literal["pending", "in_progress", "success", "failure"]] = Field(None)
    resolved_at: Optional[datetime] = Field(None)
    resolution_notes: Optional[str] = Field(None)
    action_log: List[ActionLog] = Field(default_factory=list)
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat() if v else None
        }
        from_attributes = True

