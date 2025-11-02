"""
Firebase Firestore integration service.
"""

import os
import json
import logging
from typing import Optional, List, Dict, Any
from datetime import datetime

try:
    import firebase_admin
    from firebase_admin import credentials, firestore
except ImportError:
    firebase_admin = None
    firestore = None

from ..config import FIREBASE_CREDENTIALS_PATH, FIREBASE_PROJECT_ID

logger = logging.getLogger(__name__)

# Initialize Firebase Admin SDK
_app = None
_db = None


def initialize_firebase() -> bool:
    """
    Initialize Firebase Admin SDK.
    
    Returns:
        True if initialization successful, False otherwise
    """
    global _app, _db
    
    if firebase_admin is None:
        logger.warning("firebase-admin not installed. Using mock mode.")
        return False
    
    # Check if already initialized
    if firebase_admin._apps:
        logger.info("Firebase already initialized")
        _db = firestore.client()
        return True
    
    try:
        cred_path = FIREBASE_CREDENTIALS_PATH
        
        # Try to find credentials file in multiple locations
        if not os.path.exists(cred_path):
            # Try root directory (using same filename)
            root_cred_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), os.path.basename(cred_path))
            if os.path.exists(root_cred_path):
                cred_path = root_cred_path
                logger.info(f"Found credentials at: {root_cred_path}")
            
            # Try ai_ticket_commander directory
            if not os.path.exists(cred_path):
                service_cred_path = os.path.join(os.path.dirname(__file__), '..', os.path.basename(cred_path))
                service_cred_path = os.path.normpath(service_cred_path)
                if os.path.exists(service_cred_path):
                    cred_path = service_cred_path
                    logger.info(f"Found credentials at: {service_cred_path}")
        
        if os.path.exists(cred_path):
            # Load and log service account info for diagnostics
            cred_project_id = None
            try:
                with open(cred_path, 'r') as f:
                    cred_data = json.load(f)
                    service_account_email = cred_data.get('client_email', 'unknown')
                    cred_project_id = cred_data.get('project_id', None)
                    logger.info(f"Loading Firebase credentials from: {cred_path}")
                    logger.info(f"Service Account: {service_account_email}")
                    logger.info(f"Project ID: {cred_project_id or 'not found in credentials'}")
                    
                    # Warning about permissions if needed
                    logger.info(
                        "NOTE: If you see 403 permission errors, ensure this service account has "
                        "'Cloud Datastore User' role in Google Cloud Console → IAM & Admin → IAM"
                    )
            except Exception as e:
                logger.warning(f"Could not read service account info from credentials file: {e}")
            
            cred = credentials.Certificate(cred_path)
            _app = firebase_admin.initialize_app(cred, {
                'projectId': FIREBASE_PROJECT_ID or cred_project_id
            })
            logger.info(f"Firebase initialized with credentials: {cred_path}")
        else:
            logger.warning(f"Credentials file not found at: {cred_path}")
            logger.warning("FIREBASE_CREDENTIALS_PATH not found. Using mock mode.")
            return False
        
        _db = firestore.client()
        logger.info("Firebase initialized successfully")
        return True
    except Exception as e:
        logger.error(f"Failed to initialize Firebase: {e}")
        return False


def get_db():
    """Get Firestore database instance."""
    global _db
    if _db is None:
        initialize_firebase()
    return _db


class FirebaseService:
    """Service for Firestore operations."""
    
    def __init__(self):
        self.db = get_db()
        self.mock_mode = self.db is None
        # Initialize mock storage if in mock mode
        if self.mock_mode:
            self._mock_tickets = []
            self._mock_kb = []
    
    def _to_dict(self, doc_snapshot) -> Dict[str, Any]:
        """Convert Firestore document to dictionary."""
        if self.mock_mode:
            return doc_snapshot
        
        data = doc_snapshot.to_dict()
        data['id'] = doc_snapshot.id
        return data
    
    # Ticket operations
    async def create_ticket(self, ticket_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a new ticket in Firestore."""
        if self.mock_mode:
            import uuid
            ticket_data['id'] = ticket_data.get('id', f"TKT-{uuid.uuid4().hex[:8].upper()}")
            if 'created_at' not in ticket_data:
                ticket_data['created_at'] = datetime.utcnow()
            self._mock_tickets.append(ticket_data.copy())
            return ticket_data.copy()
        
        ticket_data['created_at'] = firestore.SERVER_TIMESTAMP
        doc_ref = self.db.collection('tickets').document()
        doc_ref.set(ticket_data)
        ticket_data['id'] = doc_ref.id
        return ticket_data
    
    async def get_ticket(self, ticket_id: str) -> Optional[Dict[str, Any]]:
        """Get a ticket by ID."""
        if self.mock_mode:
            ticket = next((t for t in self._mock_tickets if t.get('id') == ticket_id), None)
            return ticket.copy() if ticket else None
        
        doc_ref = self.db.collection('tickets').document(ticket_id)
        doc = doc_ref.get()
        if doc.exists:
            return self._to_dict(doc)
        return None
    
    async def list_tickets(self, limit: int = 100) -> List[Dict[str, Any]]:
        """List all tickets."""
        if self.mock_mode:
            return [t.copy() for t in self._mock_tickets[:limit]]
        
        tickets_ref = self.db.collection('tickets').order_by('created_at', direction=firestore.Query.DESCENDING).limit(limit)
        docs = tickets_ref.stream()
        return [self._to_dict(doc) for doc in docs]
    
    async def update_ticket(self, ticket_id: str, updates: Dict[str, Any]) -> bool:
        """Update a ticket."""
        if self.mock_mode:
            ticket = next((t for t in self._mock_tickets if t.get('id') == ticket_id), None)
            if ticket:
                ticket.update(updates)
                return True
            return False
        
        doc_ref = self.db.collection('tickets').document(ticket_id)
        doc_ref.update(updates)
        return True
    
    async def add_action_log(self, ticket_id: str, action_log: Dict[str, Any]) -> bool:
        """Add an action log entry to a ticket."""
        if self.mock_mode:
            ticket = next((t for t in self._mock_tickets if t.get('id') == ticket_id), None)
            if ticket:
                if 'action_log' not in ticket:
                    ticket['action_log'] = []
                ticket['action_log'].append(action_log)
                return True
            return False
        
        doc_ref = self.db.collection('tickets').document(ticket_id)
        doc_ref.update({
            'action_log': firestore.ArrayUnion([action_log])
        })
        return True
    
    # Knowledge Base operations
    async def create_kb_entry(self, kb_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a KB entry."""
        if self.mock_mode:
            import uuid
            kb_data['id'] = kb_data.get('id', f"kb_{uuid.uuid4().hex[:8]}")
            if 'created_at' not in kb_data:
                kb_data['created_at'] = datetime.utcnow()
            self._mock_kb.append(kb_data.copy())
            return kb_data.copy()
        
        kb_data['created_at'] = firestore.SERVER_TIMESTAMP
        doc_ref = self.db.collection('kb').document()
        doc_ref.set(kb_data)
        kb_data['id'] = doc_ref.id
        return kb_data
    
    async def get_kb_entry(self, kb_id: str) -> Optional[Dict[str, Any]]:
        """Get a KB entry by ID."""
        if self.mock_mode:
            return next((k for k in self._mock_kb if k.get('id') == kb_id), None)
        
        doc_ref = self.db.collection('kb').document(kb_id)
        doc = doc_ref.get()
        if doc.exists:
            return self._to_dict(doc)
        return None
    
    async def list_kb_entries(self, limit: int = 100) -> List[Dict[str, Any]]:
        """List all KB entries."""
        if self.mock_mode:
            return [k.copy() for k in self._mock_kb[:limit]]
        
        kb_ref = self.db.collection('kb').order_by('created_at', direction=firestore.Query.DESCENDING).limit(limit)
        docs = kb_ref.stream()
        return [self._to_dict(doc) for doc in docs]


# Initialize Firebase on import
initialize_firebase()

