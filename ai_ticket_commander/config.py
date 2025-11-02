"""
Configuration module for AI Ticket Commander backend.
Handles Firebase, environment variables, and app settings.
"""

import os
from typing import Optional
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables from multiple possible locations
base_dir = Path(__file__).parent.parent
env_paths = [
    base_dir / '.env',  # Root directory .env (where user likely created it)
    Path(__file__).parent / '.env',  # ai_ticket_commander/.env
]

# Try loading from all paths (last one wins)
for env_path in env_paths:
    if env_path.exists():
        load_dotenv(env_path)
        print(f"Loaded environment from: {env_path}")

# Firebase Configuration
FIREBASE_CREDENTIALS_PATH = os.getenv("FIREBASE_CREDENTIALS_PATH", "firebase-credentials.json")
FIREBASE_PROJECT_ID = os.getenv("FIREBASE_PROJECT_ID", "")

# AI/ML Configuration
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "sentence-transformers/all-MiniLM-L6-v2")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", None)
USE_GEMINI = os.getenv("USE_GEMINI", "true").lower() == "true"
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-1.5-flash")

# FAISS Configuration
FAISS_INDEX_PATH = os.getenv("FAISS_INDEX_PATH", "faiss_index")
# Dimension: 384 for sentence-transformers, 768 for Gemini text-embedding-004
_use_gemini = os.getenv("USE_GEMINI", "true").lower() == "true" and os.getenv("GEMINI_API_KEY")
KB_EMBEDDING_DIM = 768 if _use_gemini else 384

# Decision Engine Configuration
SAFE_INTENTS = ["password_reset", "vpn_restart", "printer_clear"]
AUTO_RESOLVE_CONFIDENCE_THRESHOLD = 0.85
LOW_CONFIDENCE_THRESHOLD = 0.4

# API Configuration
API_TITLE = "AI Ticket Commander API"
API_VERSION = "1.0.0"
CORS_ORIGINS = os.getenv("CORS_ORIGINS", "http://localhost:3000,https://*.vercel.app").split(",")

# Logging
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
ENABLE_STRUCTURED_LOGGING = os.getenv("ENABLE_STRUCTURED_LOGGING", "true").lower() == "true"

# Firebase Auth (optional)
ENABLE_AUTH = os.getenv("ENABLE_AUTH", "false").lower() == "true"

# Ensure FAISS index directory exists
Path(FAISS_INDEX_PATH).parent.mkdir(parents=True, exist_ok=True)

