/**
 * API Client for AI Ticket Commander Backend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface APIResponse<T> {
  status: string
  message: string
  data: T
}

interface Ticket {
  id: string
  summary: string
  description: string
  priority: 'low' | 'medium' | 'high' | 'urgent'
  created_at: string
  detected_intent?: string
  detection_confidence?: number
  action?: 'auto_resolve' | 'route' | 'escalate'
  action_status?: 'pending' | 'in_progress' | 'success' | 'failure'
  resolved_at?: string
  resolution_notes?: string
  action_log?: Array<{
    timestamp: string
    actor: string
    step: string
    result: string
    details?: string
  }>
}

interface TicketCreate {
  summary: string
  description: string
  priority?: 'low' | 'medium' | 'high' | 'urgent'
}

interface Metrics {
  total_tickets: number
  auto_resolved: number
  escalated: number
  route_to_human: number
  avg_confidence: number
  sla_saved_hours: number
  kb_growth: string
}

interface KBEntry {
  id: string
  intent: string
  summary: string
  resolution_steps: string
  created_at: string
}

interface KBSearchResult {
  entry: KBEntry
  similarity_score: number
}

class APIClient {
  private baseURL: string

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<APIResponse<T>> {
    const url = `${this.baseURL}${endpoint}`
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Unknown error' }))
      throw new Error(error.detail || error.message || `HTTP ${response.status}`)
    }

    return response.json()
  }

  // Ticket endpoints
  async createTicket(ticket: TicketCreate): Promise<Ticket> {
    const response = await this.request<Ticket>('/tickets', {
      method: 'POST',
      body: JSON.stringify(ticket),
    })
    return response.data
  }

  async getTickets(limit: number = 100, skip: number = 0): Promise<Ticket[]> {
    const response = await this.request<Ticket[]>('/tickets', {
      method: 'GET',
    })
    // Note: Backend doesn't properly handle skip/limit yet, filter client-side if needed
    return (response.data || []).slice(skip, skip + limit)
  }

  async getTicket(id: string): Promise<Ticket> {
    const response = await this.request<Ticket>(`/tickets/${id}`, {
      method: 'GET',
    })
    return response.data
  }

  async classifyTicket(id: string): Promise<{ intent: string; confidence: number }> {
    const response = await this.request<{ intent: string; confidence: number }>(
      `/tickets/${id}/classify`,
      {
        method: 'POST',
      }
    )
    return response.data
  }

  async triggerAction(id: string, action?: string): Promise<any> {
    const url = action
      ? `/tickets/${id}/action?action=${action}`
      : `/tickets/${id}/action`
    const response = await this.request(url, {
      method: 'POST',
    })
    return response.data
  }

  async updateTicket(id: string, updates: Partial<Ticket>): Promise<Ticket> {
    const response = await this.request<Ticket>(`/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    })
    return response.data
  }

  // Metrics endpoints
  async getMetrics(): Promise<Metrics> {
    const response = await this.request<Metrics>('/metrics', {
      method: 'GET',
    })
    return response.data
  }

  // Knowledge Base endpoints
  async searchKB(query: string, topK: number = 3): Promise<KBSearchResult[]> {
    const response = await this.request<KBSearchResult[]>(
      `/kb/search?q=${encodeURIComponent(query)}&top_k=${topK}`,
      {
        method: 'GET',
      }
    )
    return response.data || []
  }

  async getKBEntries(limit: number = 100): Promise<KBEntry[]> {
    const response = await this.request<KBEntry[]>(`/kb?limit=${limit}`, {
      method: 'GET',
    })
    return response.data || []
  }

  // Health check
  async healthCheck(): Promise<{ status: string; service: string; version: string }> {
    const response = await fetch(`${this.baseURL}/health`)
    return response.json()
  }
}

// Export singleton instance
export const api = new APIClient()

// Export types
export type { Ticket, TicketCreate, Metrics, KBEntry, KBSearchResult }

