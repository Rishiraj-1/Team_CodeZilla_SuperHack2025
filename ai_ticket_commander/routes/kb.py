"""
Knowledge Base API routes.
"""

import logging
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from ..models.kb import KBEntry, KBEntryCreate, KBSearchResult
from ..models.response import APIResponse
from ..services.kb_service import get_kb_service
from ..services.firebase_service import FirebaseService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/kb", tags=["knowledge-base"])

kb_service = get_kb_service()
firebase = FirebaseService()


@router.get("/search", response_model=APIResponse[List[KBSearchResult]], summary="Search knowledge base")
async def search_kb(
    q: str = Query(..., description="Search query", min_length=1),
    top_k: int = Query(default=3, ge=1, le=10, description="Number of results")
) -> APIResponse[List[KBSearchResult]]:
    """
    Search the knowledge base using semantic similarity.
    
    Args:
        q: Search query
        top_k: Number of results to return
    
    Returns:
        List of search results with similarity scores
    """
    try:
        results = await kb_service.search(q, top_k=top_k)
        
        # Format results
        formatted_results = []
        for r in results:
            entry_data = r["entry"]
            entry = KBEntry(**entry_data)
            formatted_results.append(KBSearchResult(
                entry=entry,
                similarity_score=r["similarity_score"]
            ))
        
        logger.info(f"KB search: '{q}' returned {len(formatted_results)} results")
        
        return APIResponse.success(
            message=f"Found {len(formatted_results)} results",
            data=formatted_results
        )
    
    except Exception as e:
        logger.error(f"Error searching KB: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/ingest", response_model=APIResponse[KBEntry], summary="Add entry to knowledge base")
async def ingest_kb_entry(entry_data: KBEntryCreate) -> APIResponse[KBEntry]:
    """
    Add a resolved ticket entry to the knowledge base.
    
    Args:
        entry_data: KB entry data
    
    Returns:
        Created KB entry
    """
    try:
        entry_dict = entry_data.dict()
        entry_id = await kb_service.add_entry(entry_dict)
        
        # Get created entry
        created_entry_data = await firebase.get_kb_entry(entry_id)
        if not created_entry_data:
            raise HTTPException(status_code=500, detail="Failed to retrieve created entry")
        
        entry = KBEntry(**created_entry_data)
        
        logger.info(f"Ingested KB entry: {entry_id}")
        
        return APIResponse.success(message="KB entry added successfully", data=entry)
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error ingesting KB entry: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("", response_model=APIResponse[List[KBEntry]], summary="List all KB entries")
async def list_kb_entries(
    limit: int = Query(default=100, ge=1, le=1000)
) -> APIResponse[List[KBEntry]]:
    """
    List all knowledge base entries.
    
    Args:
        limit: Maximum number of entries to return
    
    Returns:
        List of KB entries
    """
    try:
        entries_data = await firebase.list_kb_entries(limit=limit)
        entries = [KBEntry(**e) for e in entries_data]
        
        return APIResponse.success(message=f"Retrieved {len(entries)} KB entries", data=entries)
    
    except Exception as e:
        logger.error(f"Error listing KB entries: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{entry_id}", response_model=APIResponse[KBEntry], summary="Get KB entry by ID")
async def get_kb_entry(entry_id: str) -> APIResponse[KBEntry]:
    """
    Get a KB entry by ID.
    
    Args:
        entry_id: KB entry ID
    
    Returns:
        KB entry data
    """
    try:
        entry_data = await firebase.get_kb_entry(entry_id)
        if not entry_data:
            raise HTTPException(status_code=404, detail="KB entry not found")
        
        entry = KBEntry(**entry_data)
        return APIResponse.success(message="KB entry retrieved successfully", data=entry)
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting KB entry: {e}")
        raise HTTPException(status_code=500, detail=str(e))

