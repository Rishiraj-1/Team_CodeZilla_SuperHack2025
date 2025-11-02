"""
API response models.
"""

from typing import Optional, List, Any, Generic, TypeVar
from pydantic import BaseModel, Field

T = TypeVar('T')


class APIResponse(BaseModel, Generic[T]):
    """Standard API response wrapper."""
    status: str = Field(..., description="Response status (success, error)")
    message: str = Field(..., description="Response message")
    data: Optional[T] = Field(None, description="Response data")
    
    @classmethod
    def success(cls, message: str = "Success", data: Optional[T] = None):
        return cls(status="success", message=message, data=data)
    
    @classmethod
    def error(cls, message: str = "Error", data: Optional[T] = None):
        return cls(status="error", message=message, data=data)


class PaginatedResponse(BaseModel, Generic[T]):
    """Paginated response model."""
    items: List[T] = Field(..., description="List of items")
    total: int = Field(..., description="Total count")
    page: int = Field(..., ge=1, description="Current page")
    page_size: int = Field(..., ge=1, description="Page size")


class ClassificationResult(BaseModel):
    """AI classification result."""
    intent: str = Field(..., description="Detected intent")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Confidence score")


class MetricsResponse(BaseModel):
    """Metrics dashboard response."""
    total_tickets: int
    auto_resolved: int
    escalated: int
    route_to_human: int
    avg_confidence: float
    sla_saved_hours: float
    kb_growth: str

