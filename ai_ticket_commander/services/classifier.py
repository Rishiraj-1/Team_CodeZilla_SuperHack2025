"""
AI Intent Classifier using sentence-transformers or OpenAI embeddings.
"""

import logging
from typing import Dict, Tuple, Optional
import numpy as np

from ..config import (
    EMBEDDING_MODEL,
    USE_GEMINI,
    GEMINI_API_KEY,
    GEMINI_MODEL
)

logger = logging.getLogger(__name__)

# Intent keywords mapping
INTENT_KEYWORDS = {
    "password_reset": ["password", "reset", "forgot", "locked", "account", "login", "access"],
    "vpn_restart": ["vpn", "connect", "connection", "remote", "network", "access", "timeout"],
    "printer_clear": ["printer", "print", "offline", "not responding", "queue", "stuck"],
    "email_sync": ["email", "sync", "outlook", "exchange", "mail"],
    "software_license": ["license", "expired", "subscription", "access denied"],
    "hardware_issue": ["hardware", "device", "broken", "not working"],
    "network_issue": ["network", "internet", "connection", "slow", "down"],
    "security": ["security", "2fa", "authentication", "access", "permission"],
}

# Safe intents for auto-resolution
SAFE_INTENTS = ["password_reset", "vpn_restart", "printer_clear"]


class IntentClassifier:
    """AI-powered intent classifier."""
    
    def __init__(self):
        self.model = None
        self._init_embeddings()
    
    def _init_embeddings(self):
        """Initialize embedding model."""
        try:
            if USE_GEMINI and GEMINI_API_KEY:
                logger.info("Using Google Gemini for embeddings")
                self.use_gemini = True
                self.gemini_client = None
                try:
                    import google.generativeai as genai
                    genai.configure(api_key=GEMINI_API_KEY)
                    self.gemini_client = genai.GenerativeModel(GEMINI_MODEL)
                    logger.info(f"Gemini initialized with model: {GEMINI_MODEL}")
                except ImportError:
                    logger.warning("google-generativeai not installed. Install with: pip install google-generativeai")
                    self.use_gemini = False
                except Exception as e:
                    logger.error(f"Failed to initialize Gemini: {e}")
                    self.use_gemini = False
            else:
                logger.info(f"Using local model: {EMBEDDING_MODEL}")
                from sentence_transformers import SentenceTransformer
                self.model = SentenceTransformer(EMBEDDING_MODEL)
                self.use_gemini = False
        except ImportError:
            logger.warning("sentence-transformers not installed. Using keyword matching only.")
            self.model = None
            self.use_gemini = False
    
    def _get_gemini_embedding(self, text: str) -> Optional[np.ndarray]:
        """Get embedding from Gemini API."""
        try:
            import google.generativeai as genai
            
            # Use Gemini's embedding model
            result = genai.embed_content(
                model="models/text-embedding-004",
                content=text,
                task_type="RETRIEVAL_DOCUMENT"
            )
            
            if result and 'embedding' in result:
                return np.array(result['embedding'])
            return None
        except Exception as e:
            logger.error(f"Gemini embedding error: {e}")
            return None
    
    def _get_embedding(self, text: str) -> Optional[np.ndarray]:
        """Get embedding for text."""
        if self.use_gemini:
            return self._get_gemini_embedding(text)
        elif self.model:
            return self.model.encode(text, convert_to_numpy=True)
        return None
    
    def _keyword_match(self, text: str) -> Dict[str, float]:
        """Perform keyword-based intent matching."""
        text_lower = text.lower()
        scores = {}
        
        for intent, keywords in INTENT_KEYWORDS.items():
            matches = sum(1 for keyword in keywords if keyword in text_lower)
            if matches > 0:
                scores[intent] = matches / len(keywords)
        
        return scores
    
    def _embedding_similarity(self, text: str, intent_examples: Dict[str, list]) -> Dict[str, float]:
        """Calculate embedding similarity scores."""
        text_embedding = self._get_embedding(text)
        if text_embedding is None:
            return {}
        
        scores = {}
        for intent, examples in intent_examples.items():
            example_embeddings = [self._get_embedding(ex) for ex in examples]
            example_embeddings = [e for e in example_embeddings if e is not None]
            
            if example_embeddings:
                similarities = [
                    np.dot(text_embedding, ex_emb) / (np.linalg.norm(text_embedding) * np.linalg.norm(ex_emb) + 1e-8)
                    for ex_emb in example_embeddings
                ]
                scores[intent] = max(similarities) if similarities else 0.0
        
        return scores
    
    def classify(self, summary: str, description: str = "") -> Dict[str, float]:
        """
        Classify ticket intent.
        
        Args:
            summary: Ticket summary
            description: Ticket description
            
        Returns:
            Dictionary with 'intent' and 'confidence' keys
        """
        text = f"{summary} {description}".strip()
        
        # Keyword matching
        keyword_scores = self._keyword_match(text)
        
        # Embedding similarity (if available)
        embedding_scores = {}
        if self.model or self.use_gemini:
            intent_examples = {
                "password_reset": [
                    "I forgot my password and cannot log in",
                    "Account locked after failed login attempts",
                    "Need to reset password for user account"
                ],
                "vpn_restart": [
                    "Cannot connect to corporate VPN",
                    "VPN connection times out",
                    "Remote access not working"
                ],
                "printer_clear": [
                    "Printer offline and not responding",
                    "Print queue stuck",
                    "Printer error, cannot print"
                ],
            }
            embedding_scores = self._embedding_similarity(text, intent_examples)
        
        # Combine scores
        combined_scores = {}
        all_intents = set(list(keyword_scores.keys()) + list(embedding_scores.keys()))
        
        for intent in all_intents:
            keyword_score = keyword_scores.get(intent, 0.0)
            embedding_score = embedding_scores.get(intent, 0.0)
            
            # Weighted combination: 40% keywords, 60% embeddings
            if embedding_score > 0:
                combined_scores[intent] = 0.4 * keyword_score + 0.6 * embedding_score
            else:
                combined_scores[intent] = keyword_score
        
        # Get best match
        if combined_scores:
            best_intent = max(combined_scores.items(), key=lambda x: x[1])
            return {
                "intent": best_intent[0],
                "confidence": min(best_intent[1], 1.0)
            }
        else:
            # Fallback to "other" intent
            return {
                "intent": "other",
                "confidence": 0.3
            }


# Global classifier instance
_classifier_instance = None

def get_classifier() -> IntentClassifier:
    """Get or create classifier instance."""
    global _classifier_instance
    if _classifier_instance is None:
        _classifier_instance = IntentClassifier()
    return _classifier_instance

