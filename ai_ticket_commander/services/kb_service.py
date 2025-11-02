"""
Knowledge Base Service: FAISS vector database + Firestore integration.
"""

import logging
import os
import pickle
from typing import List, Optional, Dict, Any, Tuple
import numpy as np

try:
    import faiss
    FAISS_AVAILABLE = True
except ImportError:
    FAISS_AVAILABLE = False
    faiss = None

from ..config import FAISS_INDEX_PATH, KB_EMBEDDING_DIM
from .firebase_service import FirebaseService
from .classifier import get_classifier

logger = logging.getLogger(__name__)


class KBService:
    """Knowledge Base service with FAISS vector search."""
    
    def __init__(self):
        self.index = None
        self.id_to_entry = {}
        self.firebase = FirebaseService()
        self.classifier = get_classifier()
        self.index_path = f"{FAISS_INDEX_PATH}.index"
        self.metadata_path = f"{FAISS_INDEX_PATH}.meta"
        self._load_index()
    
    def _load_index(self):
        """Load FAISS index from disk or create new."""
        if not FAISS_AVAILABLE:
            logger.warning("FAISS not available. Using in-memory storage.")
            self.index = None
            return
        
        try:
            if os.path.exists(self.index_path) and os.path.exists(self.metadata_path):
                # Load existing index
                self.index = faiss.read_index(self.index_path)
                with open(self.metadata_path, 'rb') as f:
                    self.id_to_entry = pickle.load(f)
                logger.info(f"Loaded FAISS index with {self.index.ntotal} vectors")
            else:
                # Create new index
                self.index = faiss.IndexFlatL2(KB_EMBEDDING_DIM)
                self.id_to_entry = {}
                logger.info("Created new FAISS index")
        except Exception as e:
            logger.error(f"Error loading FAISS index: {e}")
            self.index = faiss.IndexFlatL2(KB_EMBEDDING_DIM)
            self.id_to_entry = {}
    
    def _save_index(self):
        """Save FAISS index to disk."""
        if not FAISS_AVAILABLE or self.index is None:
            return
        
        try:
            faiss.write_index(self.index, self.index_path)
            with open(self.metadata_path, 'wb') as f:
                pickle.dump(self.id_to_entry, f)
            logger.info("Saved FAISS index to disk")
        except Exception as e:
            logger.error(f"Error saving FAISS index: {e}")
    
    def _get_embedding(self, text: str) -> Optional[np.ndarray]:
        """Get embedding for text."""
        if self.classifier.model or self.classifier.use_openai:
            embedding = self.classifier._get_embedding(text)
            if embedding is not None:
                return embedding.astype('float32')
        return None
    
    async def add_entry(self, entry_data: Dict[str, Any]) -> str:
        """
        Add a KB entry with embedding.
        
        Args:
            entry_data: KB entry data (intent, summary, resolution_steps)
        
        Returns:
            Entry ID
        """
        # Generate embedding
        text = f"{entry_data.get('summary', '')} {entry_data.get('resolution_steps', '')}"
        embedding = self._get_embedding(text)
        
        if embedding is None:
            logger.warning("Could not generate embedding. Storing without vector.")
            embedding = np.zeros(KB_EMBEDDING_DIM, dtype='float32')
        
        # Store in Firestore
        kb_entry = {
            "intent": entry_data.get("intent"),
            "summary": entry_data.get("summary"),
            "resolution_steps": entry_data.get("resolution_steps"),
            "embedding": embedding.tolist() if embedding is not None else None,
        }
        
        kb_entry = await self.firebase.create_kb_entry(kb_entry)
        entry_id = kb_entry.get("id", f"kb_{len(self.id_to_entry) + 1}")
        
        # Add to FAISS index
        if FAISS_AVAILABLE and self.index is not None:
            # Reshape for FAISS (1 x dim)
            embedding = embedding.reshape(1, -1)
            self.index.add(embedding)
            self.id_to_entry[self.index.ntotal - 1] = entry_id
            self._save_index()
        
        logger.info(f"Added KB entry: {entry_id}")
        return entry_id
    
    async def search(self, query: str, top_k: int = 3) -> List[Dict[str, Any]]:
        """
        Search KB using FAISS similarity search.
        
        Args:
            query: Search query
            top_k: Number of results to return
        
        Returns:
            List of search results with similarity scores
        """
        # Get query embedding
        query_embedding = self._get_embedding(query)
        
        if query_embedding is None or not FAISS_AVAILABLE or self.index is None:
            # Fallback to Firestore text search
            logger.warning("FAISS not available or embedding failed. Using Firestore fallback.")
            all_entries = await self.firebase.list_kb_entries(limit=100)
            
            # Simple keyword matching
            query_lower = query.lower()
            results = []
            for entry in all_entries:
                text = f"{entry.get('summary', '')} {entry.get('resolution_steps', '')}".lower()
                if any(word in text for word in query_lower.split()):
                    results.append({
                        "entry": entry,
                        "similarity_score": 0.5  # Placeholder score
                    })
            
            return results[:top_k]
        
        # Reshape for FAISS
        query_embedding = query_embedding.reshape(1, -1)
        
        # Search FAISS
        distances, indices = self.index.search(query_embedding, min(top_k, self.index.ntotal))
        
        results = []
        for i, idx in enumerate(indices[0]):
            if idx < 0 or idx not in self.id_to_entry:
                continue
            
            entry_id = self.id_to_entry[idx]
            entry = await self.firebase.get_kb_entry(entry_id)
            
            if entry:
                # Convert distance to similarity (L2 distance → similarity)
                distance = float(distances[0][i])
                similarity = 1.0 / (1.0 + distance)  # Simple conversion
                
                results.append({
                    "entry": entry,
                    "similarity_score": min(similarity, 1.0)
                })
        
        # Sort by similarity
        results.sort(key=lambda x: x["similarity_score"], reverse=True)
        return results[:top_k]
    
    async def ingest_resolved_ticket(self, ticket: Dict[str, Any]) -> Optional[str]:
        """
        Ingest a resolved ticket into the knowledge base.
        
        Args:
            ticket: Resolved ticket data
        
        Returns:
            KB entry ID if successful, None otherwise
        """
        intent = ticket.get("detected_intent")
        resolution_notes = ticket.get("resolution_notes", "")
        summary = ticket.get("summary", "")
        
        if not intent or not resolution_notes:
            logger.warning("Ticket missing intent or resolution notes. Cannot ingest.")
            return None
        
        entry_data = {
            "intent": intent,
            "summary": summary,
            "resolution_steps": resolution_notes
        }
        
        return await self.add_entry(entry_data)


# Global KB service instance
_kb_service_instance = None

def get_kb_service() -> KBService:
    """Get or create KB service instance."""
    global _kb_service_instance
    if _kb_service_instance is None:
        _kb_service_instance = KBService()
    return _kb_service_instance

