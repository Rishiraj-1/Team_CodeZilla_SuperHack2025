"""
Metrics API routes.
"""

import logging
from fastapi import APIRouter, HTTPException

from ..models.response import APIResponse, MetricsResponse
from ..services.metrics_service import get_metrics_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/metrics", tags=["metrics"])

metrics_service = get_metrics_service()


def _handle_firebase_error(error: Exception) -> HTTPException:
    """Handle Firebase-related errors with helpful messages."""
    error_str = str(error).lower()
    
    # Check for permission errors
    if "403" in error_str or "permission" in error_str or "insufficient" in error_str:
        logger.error(f"Firebase permission error: {error}")
        
        # Try to get project ID from config for more helpful message
        from ..config import FIREBASE_PROJECT_ID
        project_id = FIREBASE_PROJECT_ID or "your-project-id"
        
        detail = (
            "Firebase Admin SDK permissions issue.\n\n"
            "QUICK FIX:\n"
            f"1. Go to https://console.cloud.google.com/iam-admin/iam?project={project_id}\n"
            "2. Find your service account (starts with 'firebase-adminsdk-...')\n"
            "3. Click the pencil icon to edit\n"
            "4. Click 'ADD ANOTHER ROLE'\n"
            "5. Select 'Cloud Datastore User'\n"
            "6. Click 'SAVE'\n\n"
            "ADDITIONAL CHECKS:\n"
            "- Ensure Firestore API is enabled: https://console.cloud.google.com/apis/library/firestore.googleapis.com\n"
            "- Verify FIREBASE_PROJECT_ID matches your Firebase project\n"
            "- Check server logs for the exact service account email being used\n\n"
            f"Full error: {str(error)}\n"
            "See FIREBASE_SETUP.md section 'Issue: 403 Missing or insufficient permissions' for detailed steps."
        )
        return HTTPException(status_code=403, detail=detail)
    
    # Generic error
    logger.error(f"Error calculating metrics: {error}")
    return HTTPException(status_code=500, detail=str(error))


@router.get("", response_model=APIResponse[MetricsResponse], summary="Get dashboard metrics")
async def get_metrics() -> APIResponse[MetricsResponse]:
    """
    Get all dashboard metrics.
    
    Returns:
        Metrics data including:
        - total_tickets: Total number of tickets
        - auto_resolved: Number of auto-resolved tickets
        - escalated: Number of escalated tickets
        - route_to_human: Number of tickets routed to human
        - avg_confidence: Average confidence score
        - sla_saved_hours: Estimated SLA hours saved
        - kb_growth: KB growth percentage
    """
    try:
        metrics = await metrics_service.calculate_metrics()
        metrics_response = MetricsResponse(**metrics)
        
        logger.info("Metrics calculated successfully")
        
        return APIResponse.success(message="Metrics retrieved successfully", data=metrics_response)
    
    except HTTPException:
        raise
    except Exception as e:
        raise _handle_firebase_error(e)

