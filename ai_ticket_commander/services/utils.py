"""
Utility functions for services.
"""

import json
import logging
from datetime import datetime
from typing import Any, Dict

from ..config import ENABLE_STRUCTURED_LOGGING

logger = logging.getLogger(__name__)


def log_action(
    action: str,
    actor: str,
    step: str,
    result: str,
    details: str = None,
    **kwargs
) -> Dict[str, Any]:
    """
    Create a structured action log entry.
    
    Args:
        action: Action name
        actor: Who performed the action
        step: Step name
        result: Result (success, failure, skipped)
        details: Additional details
        **kwargs: Extra fields
        
    Returns:
        Action log dictionary
    """
    log_entry = {
        "timestamp": datetime.utcnow().isoformat(),
        "actor": actor,
        "step": step,
        "result": result,
    }
    
    if details:
        log_entry["details"] = details
    
    log_entry.update(kwargs)
    
    # Log to console
    if ENABLE_STRUCTURED_LOGGING:
        logger.info(json.dumps(log_entry))
    else:
        logger.info(f"{actor} - {step}: {result}")
    
    return log_entry


def safe_float(value: Any, default: float = 0.0) -> float:
    """Safely convert value to float."""
    try:
        return float(value)
    except (ValueError, TypeError):
        return default


def calculate_sla_hours(tickets: list) -> float:
    """
    Calculate estimated SLA hours saved from auto-resolved tickets.
    Assumes average manual resolution takes 30 minutes.
    """
    auto_resolved = sum(1 for t in tickets if getattr(t, 'action_status', None) == 'success')
    return round(auto_resolved * 0.5, 2)  # 0.5 hours per ticket

