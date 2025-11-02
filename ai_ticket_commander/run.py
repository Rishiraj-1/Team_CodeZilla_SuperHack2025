"""
Quick start script for AI Ticket Commander backend.
"""

import uvicorn
from ai_ticket_commander.config import LOG_LEVEL

if __name__ == "__main__":
    uvicorn.run(
        "ai_ticket_commander.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level=LOG_LEVEL.lower()
    )

