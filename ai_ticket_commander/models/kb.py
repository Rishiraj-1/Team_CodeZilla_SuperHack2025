"""
Knowledge Base entry models.
"""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field


class KBEntryCreate(BaseModel):
    """Model for creating a KB entry from a resolved ticket."""
    intent: str = Field(..., description="Detected intent category")
    summary: str = Field(..., description="Brief summary")
    resolution_steps: str = Field(..., description="Steps taken to resolve")


class KBEntry(BaseModel):
    """Knowledge Base entry model."""
    id: str = Field(..., description="KB entry ID")
    intent: str = Field(..., description="Intent category")
    summary: str = Field(..., description="Brief summary")
    resolution_steps: str = Field(..., description="Resolution steps")
    embedding: Optional[List[float]] = Field(None, description="Vector embedding")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        json_encoders = {
            datetime: lambda v: v.isoformat() if v else None
        }
        from_attributes = True


class KBSearchResult(BaseModel):
    """Knowledge Base search result."""
    entry: KBEntry
    similarity_score: float = Field(..., ge=0.0, le=1.0, description="Similarity score")

