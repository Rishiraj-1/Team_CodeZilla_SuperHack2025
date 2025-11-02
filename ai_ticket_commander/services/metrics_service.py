"""
Metrics Calculation Service for Dashboard.
"""

import logging
from typing import List, Dict, Any
from datetime import datetime, timedelta

from .firebase_service import FirebaseService
from .utils import safe_float, calculate_sla_hours

logger = logging.getLogger(__name__)


class MetricsService:
    """Service for calculating dashboard metrics."""
    
    def __init__(self):
        self.firebase = FirebaseService()
    
    async def calculate_metrics(self) -> Dict[str, Any]:
        """
        Calculate all dashboard metrics.
        
        Returns:
            Dictionary with all metrics
        """
        tickets = await self.firebase.list_tickets(limit=10000)
        
        if not tickets:
            return self._empty_metrics()
        
        # Calculate basic metrics
        total_tickets = len(tickets)
        auto_resolved = sum(1 for t in tickets if t.get("action") == "auto_resolve" and t.get("action_status") == "success")
        escalated = sum(1 for t in tickets if t.get("action") == "escalate")
        route_to_human = sum(1 for t in tickets if t.get("action") == "route")
        
        # Calculate average confidence
        confidences = [safe_float(t.get("detection_confidence", 0)) for t in tickets if t.get("detection_confidence")]
        avg_confidence = sum(confidences) / len(confidences) if confidences else 0.0
        
        # Calculate SLA savings (0.5 hours per auto-resolved ticket)
        sla_saved_hours = round(auto_resolved * 0.5, 2)
        
        # Calculate KB growth (compare last 30 days to previous 30 days)
        kb_growth = await self._calculate_kb_growth()
        
        return {
            "total_tickets": total_tickets,
            "auto_resolved": auto_resolved,
            "escalated": escalated,
            "route_to_human": route_to_human,
            "avg_confidence": round(avg_confidence, 2),
            "sla_saved_hours": sla_saved_hours,
            "kb_growth": kb_growth
        }
    
    async def _calculate_kb_growth(self) -> str:
        """Calculate KB growth percentage."""
        try:
            kb_entries = await self.firebase.list_kb_entries(limit=10000)
            
            if not kb_entries:
                return "0%"
            
            # Get current date
            now = datetime.utcnow()
            thirty_days_ago = now - timedelta(days=30)
            sixty_days_ago = now - timedelta(days=60)
            
            # Count entries in last 30 days
            recent_count = 0
            previous_count = 0
            
            for entry in kb_entries:
                created_at = entry.get("created_at")
                if isinstance(created_at, str):
                    try:
                        # Try parsing ISO format with timezone
                        created_at = datetime.fromisoformat(created_at.replace('Z', '+00:00'))
                    except (ValueError, AttributeError):
                        try:
                            # Try parsing without timezone
                            created_at = datetime.fromisoformat(created_at)
                        except (ValueError, AttributeError):
                            continue
                
                if isinstance(created_at, datetime):
                    if created_at >= thirty_days_ago:
                        recent_count += 1
                    elif thirty_days_ago > created_at >= sixty_days_ago:
                        previous_count += 1
            
            if previous_count == 0:
                return "+0%" if recent_count == 0 else "+100%"
            
            growth = ((recent_count - previous_count) / previous_count) * 100
            sign = "+" if growth >= 0 else ""
            return f"{sign}{growth:.1f}%"
        
        except Exception as e:
            logger.error(f"Error calculating KB growth: {e}")
            return "0%"
    
    def _empty_metrics(self) -> Dict[str, Any]:
        """Return empty metrics structure."""
        return {
            "total_tickets": 0,
            "auto_resolved": 0,
            "escalated": 0,
            "route_to_human": 0,
            "avg_confidence": 0.0,
            "sla_saved_hours": 0.0,
            "kb_growth": "0%"
        }


# Global metrics service instance
_metrics_service_instance = None

def get_metrics_service() -> MetricsService:
    """Get or create metrics service instance."""
    global _metrics_service_instance
    if _metrics_service_instance is None:
        _metrics_service_instance = MetricsService()
    return _metrics_service_instance

