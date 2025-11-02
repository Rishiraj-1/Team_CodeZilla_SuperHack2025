"""
Decision Engine: Determines auto-resolve, route, or escalate actions.
"""

import logging
from typing import Literal, Dict, Any

from ..config import (
    SAFE_INTENTS,
    AUTO_RESOLVE_CONFIDENCE_THRESHOLD,
    LOW_CONFIDENCE_THRESHOLD
)

logger = logging.getLogger(__name__)


def make_decision(
    intent: str,
    confidence: float,
    priority: str = "medium"
) -> Literal["auto_resolve", "route", "escalate"]:
    """
    Make decision on ticket action based on intent, confidence, and priority.
    
    Args:
        intent: Detected intent
        confidence: Confidence score (0.0 - 1.0)
        priority: Ticket priority (low, medium, high, urgent)
    
    Returns:
        Decision action: auto_resolve, route, or escalate
    """
    # High confidence + safe intent → auto-resolve
    if confidence >= AUTO_RESOLVE_CONFIDENCE_THRESHOLD and intent in SAFE_INTENTS:
        logger.info(f"Auto-resolving ticket: intent={intent}, confidence={confidence:.2f}")
        return "auto_resolve"
    
    # Low confidence or urgent priority → escalate
    if confidence < LOW_CONFIDENCE_THRESHOLD or priority == "urgent":
        logger.info(f"Escalating ticket: confidence={confidence:.2f}, priority={priority}")
        return "escalate"
    
    # Medium confidence or unknown intent → route to human
    logger.info(f"Routing ticket to human: intent={intent}, confidence={confidence:.2f}")
    return "route"


def get_action_details(action: str, intent: str) -> Dict[str, Any]:
    """
    Get details for an action.
    
    Args:
        action: Action type
        intent: Detected intent
    
    Returns:
        Dictionary with action details
    """
    action_map = {
        "auto_resolve": {
            "status": "pending",
            "description": f"Automatic resolution via {intent} script"
        },
        "route": {
            "status": "pending",
            "description": "Ticket routed to support team for manual handling"
        },
        "escalate": {
            "status": "pending",
            "description": "Ticket escalated to senior support team"
        }
    }
    
    return action_map.get(action, {
        "status": "pending",
        "description": "Action pending"
    })

