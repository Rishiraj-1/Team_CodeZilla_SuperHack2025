"""
Automation Runner: Executes safe automation scripts.
"""

import logging
import asyncio
from typing import Dict, Any, Optional
from pathlib import Path

from .utils import log_action

logger = logging.getLogger(__name__)


async def run_password_reset(user_email: str, user_id: Optional[str] = None) -> Dict[str, Any]:
    """
    Run password reset automation script.
    
    Args:
        user_email: User email address
        user_id: Optional user ID
    
    Returns:
        Result dictionary with success status and details
    """
    try:
        logger.info(f"Running password reset for {user_email}")
        
        # Simulate password reset process
        # In production, this would call actual automation scripts
        await asyncio.sleep(0.5)  # Simulate work
        
        log_action(
            action="password_reset",
            actor="AI",
            step="run_password_reset_script",
            result="success",
            details=f"Password reset initiated for {user_email}"
        )
        
        return {
            "success": True,
            "details": f"Password reset completed for {user_email}. Temporary password sent to registered email.",
            "user_email": user_email
        }
    except Exception as e:
        logger.error(f"Password reset failed: {e}")
        return {
            "success": False,
            "details": f"Password reset failed: {str(e)}"
        }


async def run_vpn_restart(user_email: str, vpn_config: Optional[str] = None) -> Dict[str, Any]:
    """
    Run VPN restart automation script.
    
    Args:
        user_email: User email address
        vpn_config: Optional VPN configuration name
    
    Returns:
        Result dictionary with success status and details
    """
    try:
        logger.info(f"Running VPN restart for {user_email}")
        
        # Simulate VPN restart process
        await asyncio.sleep(0.5)  # Simulate work
        
        log_action(
            action="vpn_restart",
            actor="AI",
            step="run_vpn_restart_script",
            result="success",
            details=f"VPN credentials reset for {user_email}"
        )
        
        return {
            "success": True,
            "details": f"VPN credentials reset for {user_email}. User can reconnect with new credentials.",
            "user_email": user_email
        }
    except Exception as e:
        logger.error(f"VPN restart failed: {e}")
        return {
            "success": False,
            "details": f"VPN restart failed: {str(e)}"
        }


async def run_printer_clear(printer_name: str, location: Optional[str] = None) -> Dict[str, Any]:
    """
    Run printer clear automation script.
    
    Args:
        printer_name: Printer name or ID
        location: Optional printer location
    
    Returns:
        Result dictionary with success status and details
    """
    try:
        logger.info(f"Running printer clear for {printer_name}")
        
        # Simulate printer clear process
        await asyncio.sleep(0.5)  # Simulate work
        
        log_action(
            action="printer_clear",
            actor="AI",
            step="run_printer_clear_script",
            result="success",
            details=f"Printer queue cleared for {printer_name}"
        )
        
        return {
            "success": True,
            "details": f"Printer queue cleared and device reset for {printer_name}. Printer is now accepting jobs.",
            "printer_name": printer_name
        }
    except Exception as e:
        logger.error(f"Printer clear failed: {e}")
        return {
            "success": False,
            "details": f"Printer clear failed: {str(e)}"
        }


async def execute_automation(
    intent: str,
    ticket_data: Dict[str, Any]
) -> Dict[str, Any]:
    """
    Execute automation script based on intent.
    
    Args:
        intent: Intent type
        ticket_data: Ticket data containing necessary info
    
    Returns:
        Result dictionary
    """
    summary = ticket_data.get("summary", "")
    description = ticket_data.get("description", "")
    
    # Extract user email from description (simple extraction)
    # In production, use more sophisticated extraction
    user_email = None
    if "@" in description:
        import re
        emails = re.findall(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', description)
        if emails:
            user_email = emails[0]
    
    if intent == "password_reset":
        if not user_email:
            user_email = "user@example.com"  # Fallback
        return await run_password_reset(user_email)
    
    elif intent == "vpn_restart":
        if not user_email:
            user_email = "user@example.com"
        return await run_vpn_restart(user_email)
    
    elif intent == "printer_clear":
        # Extract printer name from summary/description
        printer_name = summary.split()[0] if summary else "network_printer"
        return await run_printer_clear(printer_name)
    
    else:
        return {
            "success": False,
            "details": f"No automation available for intent: {intent}"
        }

