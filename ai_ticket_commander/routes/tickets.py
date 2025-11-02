"""
Ticket API routes.
"""

import logging
from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, HTTPException
from fastapi.params import Path, Query
from pydantic import BaseModel

from ..models.ticket import Ticket, TicketCreate, TicketUpdate, ActionLog
from ..models.response import APIResponse, ClassificationResult
from ..services.firebase_service import FirebaseService
from ..services.classifier import get_classifier
from ..services.decision_engine import make_decision, get_action_details
from ..services.automation_runner import execute_automation
from ..services.utils import log_action
from ..services.kb_service import get_kb_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/tickets", tags=["tickets"])

firebase = FirebaseService()
classifier = get_classifier()
kb_service = get_kb_service()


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
    logger.error(f"Firebase error: {error}")
    return HTTPException(status_code=500, detail=str(error))


@router.post("", response_model=APIResponse[Ticket], summary="Create new ticket")
async def create_ticket(ticket_data: TicketCreate) -> APIResponse[Ticket]:
    """
    Create a new support ticket.
    
    Args:
        ticket_data: Ticket creation data
    
    Returns:
        Created ticket
    """
    try:
        ticket_dict = ticket_data.dict()
        ticket_dict["created_at"] = datetime.utcnow()
        ticket_dict["action_status"] = None
        
        created = await firebase.create_ticket(ticket_dict)
        ticket = Ticket(**created)
        
        logger.info(f"Created ticket: {ticket.id}")
        return APIResponse.success(message="Ticket created successfully", data=ticket)
    
    except HTTPException:
        raise
    except Exception as e:
        raise _handle_firebase_error(e)


@router.get("", response_model=APIResponse[List[Ticket]], summary="List all tickets")
async def list_tickets(
    limit: int = Query(default=100, ge=1, le=1000),
    skip: int = Query(default=0, ge=0)
) -> APIResponse[List[Ticket]]:
    """
    List all tickets.
    
    Args:
        limit: Maximum number of tickets to return
        skip: Number of tickets to skip
    
    Returns:
        List of tickets
    """
    try:
        tickets_data = await firebase.list_tickets(limit=limit + skip)
        tickets_data = tickets_data[skip:]
        
        tickets = [Ticket(**t) for t in tickets_data]
        
        return APIResponse.success(message=f"Retrieved {len(tickets)} tickets", data=tickets)
    
    except HTTPException:
        raise
    except Exception as e:
        raise _handle_firebase_error(e)


@router.get("/{ticket_id}", response_model=APIResponse[Ticket], summary="Get ticket by ID")
async def get_ticket(ticket_id: str = Path(..., description="Ticket ID")) -> APIResponse[Ticket]:
    """
    Get a ticket by ID.
    
    Args:
        ticket_id: Ticket ID
    
    Returns:
        Ticket data
    """
    try:
        ticket_data = await firebase.get_ticket(ticket_id)
        
        if not ticket_data:
            raise HTTPException(status_code=404, detail="Ticket not found")
        
        ticket = Ticket(**ticket_data)
        return APIResponse.success(message="Ticket retrieved successfully", data=ticket)
    
    except HTTPException:
        raise
    except Exception as e:
        raise _handle_firebase_error(e)


@router.post("/{ticket_id}/classify", response_model=APIResponse[ClassificationResult], summary="Classify ticket intent")
async def classify_ticket(ticket_id: str = Path(..., description="Ticket ID")) -> APIResponse[ClassificationResult]:
    """
    Run AI classification on a ticket and update its intent and decision.
    
    Args:
        ticket_id: Ticket ID
    
    Returns:
        Classification result
    """
    try:
        # Get ticket
        ticket_data = await firebase.get_ticket(ticket_id)
        if not ticket_data:
            raise HTTPException(status_code=404, detail="Ticket not found")
        
        # Classify
        summary = ticket_data.get("summary", "")
        description = ticket_data.get("description", "")
        result = classifier.classify(summary, description)
        
        # Make decision
        priority = ticket_data.get("priority", "medium")
        action = make_decision(result["intent"], result["confidence"], priority)
        action_details = get_action_details(action, result["intent"])
        
        # Update ticket
        updates = {
            "detected_intent": result["intent"],
            "detection_confidence": result["confidence"],
            "action": action,
            "action_status": action_details["status"]
        }
        
        await firebase.update_ticket(ticket_id, updates)
        
        # Log action
        await firebase.add_action_log(ticket_id, log_action(
            action="classify",
            actor="AI",
            step="intent_classification",
            result="success",
            details=f"Intent: {result['intent']}, Confidence: {result['confidence']:.2f}"
        ))
        
        logger.info(f"Classified ticket {ticket_id}: {result['intent']} ({result['confidence']:.2f})")
        
        return APIResponse.success(
            message="Ticket classified successfully",
            data=ClassificationResult(**result)
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise _handle_firebase_error(e)


@router.post("/{ticket_id}/action", response_model=APIResponse[dict], summary="Trigger action on ticket")
async def trigger_action(
    ticket_id: str = Path(..., description="Ticket ID"),
    action: Optional[str] = Query(None, description="Override action (auto_resolve, route, escalate)")
) -> APIResponse[dict]:
    """
    Trigger an action on a ticket (auto-resolve, route, or escalate).
    
    Args:
        ticket_id: Ticket ID
        action: Optional action override
    
    Returns:
        Action result
    """
    try:
        # Get ticket
        ticket_data = await firebase.get_ticket(ticket_id)
        if not ticket_data:
            raise HTTPException(status_code=404, detail="Ticket not found")
        
        # Determine action
        if action is None:
            action = ticket_data.get("action")
            if not action:
                # Need to classify first
                raise HTTPException(status_code=400, detail="Ticket not classified. Run /classify first.")
        
        # Execute automation if auto-resolve
        result_data = {}
        if action == "auto_resolve":
            intent = ticket_data.get("detected_intent")
            if not intent:
                raise HTTPException(status_code=400, detail="No intent detected. Run /classify first.")
            
            # Execute automation
            automation_result = await execute_automation(intent, ticket_data)
            
            # Update ticket status
            updates = {
                "action_status": "success" if automation_result.get("success") else "failure",
                "resolved_at": datetime.utcnow() if automation_result.get("success") else None,
                "resolution_notes": automation_result.get("details", "")
            }
            
            await firebase.update_ticket(ticket_id, updates)
            
            # Log action
            await firebase.add_action_log(ticket_id, log_action(
                action="automation",
                actor="AI",
                step=f"run_{intent}_script",
                result="success" if automation_result.get("success") else "failure",
                details=automation_result.get("details", "")
            ))
            
            # Ingest into KB if successful
            if automation_result.get("success"):
                ticket_data.update(updates)
                kb_entry_id = await kb_service.ingest_resolved_ticket(ticket_data)
                if kb_entry_id:
                    logger.info(f"Ingested ticket {ticket_id} into KB as {kb_entry_id}")
            
            result_data = automation_result
        
        elif action == "route":
            updates = {
                "action_status": "pending"
            }
            await firebase.update_ticket(ticket_id, updates)
            
            await firebase.add_action_log(ticket_id, log_action(
                action="route",
                actor="AI",
                step="route_to_human",
                result="success",
                details="Ticket routed to support team"
            ))
            
            result_data = {"success": True, "details": "Ticket routed to support team"}
        
        elif action == "escalate":
            updates = {
                "action_status": "pending"
            }
            await firebase.update_ticket(ticket_id, updates)
            
            await firebase.add_action_log(ticket_id, log_action(
                action="escalate",
                actor="AI",
                step="escalate_to_senior",
                result="success",
                details="Ticket escalated to senior support team"
            ))
            
            result_data = {"success": True, "details": "Ticket escalated to senior support team"}
        
        else:
            raise HTTPException(status_code=400, detail=f"Invalid action: {action}")
        
        logger.info(f"Action {action} triggered for ticket {ticket_id}")
        
        return APIResponse.success(
            message=f"Action {action} executed successfully",
            data=result_data
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise _handle_firebase_error(e)


@router.patch("/{ticket_id}", response_model=APIResponse[Ticket], summary="Update ticket")
async def update_ticket(
    ticket_id: str = Path(..., description="Ticket ID"),
    updates: TicketUpdate = None
) -> APIResponse[Ticket]:
    """
    Update ticket fields.
    
    Args:
        ticket_id: Ticket ID
        updates: Fields to update
    
    Returns:
        Updated ticket
    """
    try:
        ticket_data = await firebase.get_ticket(ticket_id)
        if not ticket_data:
            raise HTTPException(status_code=404, detail="Ticket not found")
        
        # Prepare updates (exclude None values)
        update_dict = updates.dict(exclude_none=True)
        if not update_dict:
            raise HTTPException(status_code=400, detail="No fields to update")
        
        await firebase.update_ticket(ticket_id, update_dict)
        
        # Get updated ticket
        updated_ticket_data = await firebase.get_ticket(ticket_id)
        ticket = Ticket(**updated_ticket_data)
        
        logger.info(f"Updated ticket: {ticket_id}")
        
        return APIResponse.success(message="Ticket updated successfully", data=ticket)
    
    except HTTPException:
        raise
    except Exception as e:
        raise _handle_firebase_error(e)

