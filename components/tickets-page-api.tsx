"use client"

import { useState, useEffect } from "react"
import { Search, ChevronRight, AlertCircle, CheckCircle, Clock, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { api, type Ticket } from "@/lib/api"

export function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [filteredTickets, setFilteredTickets] = useState<Ticket[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch tickets from API
  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true)
        const data = await api.getTickets(100, 0)
        setTickets(data)
        setFilteredTickets(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load tickets")
        console.error("Error fetching tickets:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchTickets()
    
    // Refresh tickets every 5 seconds
    const interval = setInterval(fetchTickets, 5000)
    return () => clearInterval(interval)
  }, [])

  // Filter tickets
  useEffect(() => {
    let result = tickets
    if (searchTerm) {
      result = result.filter(
        (t) =>
          t.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.id.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }
    if (filterStatus !== "all") {
      const statusMap: Record<string, string> = {
        "Resolved": "success",
        "Resolving": "in_progress",
        "Escalated": "escalate",
      }
      result = result.filter((t) => t.action_status === statusMap[filterStatus])
    }
    setFilteredTickets(result)
  }, [searchTerm, filterStatus, tickets])

  const getStatusIcon = (ticket: Ticket) => {
    if (ticket.action_status === "success") {
      return <CheckCircle className="w-5 h-5 text-green-500" />
    }
    if (ticket.action_status === "in_progress") {
      return <Clock className="w-5 h-5 text-blue-500" />
    }
    if (ticket.action === "escalate") {
      return <AlertCircle className="w-5 h-5 text-red-500" />
    }
    return <Clock className="w-5 h-5 text-foreground/40" />
  }

  const getStatusLabel = (ticket: Ticket) => {
    if (ticket.action_status === "success") return "Resolved"
    if (ticket.action_status === "in_progress") return "Resolving"
    if (ticket.action === "escalate") return "Escalated"
    if (ticket.action === "route") return "Routed"
    return "Pending"
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
      case "urgent":
        return "bg-red-500/20 text-red-300"
      case "medium":
        return "bg-yellow-500/20 text-yellow-300"
      case "low":
        return "bg-blue-500/20 text-blue-300"
      default:
        return "bg-foreground/10 text-foreground/60"
    }
  }

  const handleClassify = async (ticketId: string) => {
    try {
      await api.classifyTicket(ticketId)
      // Refresh tickets
      const data = await api.getTickets(100, 0)
      setTickets(data)
    } catch (err) {
      console.error("Error classifying ticket:", err)
      alert("Failed to classify ticket. Please try again.")
    }
  }

  const handleTriggerAction = async (ticketId: string) => {
    try {
      await api.triggerAction(ticketId)
      // Refresh tickets
      const data = await api.getTickets(100, 0)
      setTickets(data)
    } catch (err) {
      console.error("Error triggering action:", err)
      alert("Failed to trigger action. Please try again.")
    }
  }

  const stats = {
    total: tickets.length,
    resolved: tickets.filter((t) => t.action_status === "success").length,
    inProgress: tickets.filter((t) => t.action_status === "in_progress").length,
    escalated: tickets.filter((t) => t.action === "escalate").length,
  }

  if (loading && tickets.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-500 mb-2">Error loading tickets</p>
          <p className="text-sm text-foreground/60">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8 px-4 md:px-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2 text-foreground">Support Tickets</h1>
        <p className="text-foreground/60">Manage and track all IT support tickets</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-card/50 backdrop-blur-sm border border-accent/20 rounded-lg p-4">
          <p className="text-sm text-foreground/60 mb-1">Total Tickets</p>
          <p className="text-2xl font-bold text-foreground">{stats.total}</p>
        </div>
        <div className="bg-card/50 backdrop-blur-sm border border-accent/20 rounded-lg p-4">
          <p className="text-sm text-foreground/60 mb-1">Resolved</p>
          <p className="text-2xl font-bold text-green-500">{stats.resolved}</p>
        </div>
        <div className="bg-card/50 backdrop-blur-sm border border-accent/20 rounded-lg p-4">
          <p className="text-sm text-foreground/60 mb-1">In Progress</p>
          <p className="text-2xl font-bold text-blue-500">{stats.inProgress}</p>
        </div>
        <div className="bg-card/50 backdrop-blur-sm border border-accent/20 rounded-lg p-4">
          <p className="text-sm text-foreground/60 mb-1">Escalated</p>
          <p className="text-2xl font-bold text-red-500">{stats.escalated}</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
          <Input
            placeholder="Search tickets..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-background/50 border-accent/20"
          />
        </div>
        <div className="flex gap-2">
          {["all", "Resolved", "Resolving", "Escalated"].map((status) => (
            <Button
              key={status}
              variant={filterStatus === status ? "default" : "outline"}
              onClick={() => setFilterStatus(status)}
              className="rounded-full"
            >
              {status}
            </Button>
          ))}
        </div>
      </div>

      {/* Tickets Table */}
      <div className="bg-card/50 backdrop-blur-sm border border-accent/20 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-accent/5 border-b border-accent/20">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">ID</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Summary</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Priority</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Confidence</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-accent/10">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-foreground/60">
                    No tickets found
                  </td>
                </tr>
              ) : (
                filteredTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="hover:bg-accent/5 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4 text-sm font-mono text-foreground/80">{ticket.id}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-foreground">{ticket.summary}</div>
                      <div className="text-sm text-foreground/60 mt-1 line-clamp-1">
                        {ticket.description}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${getPriorityColor(ticket.priority)}`}
                      >
                        {ticket.priority.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(ticket)}
                        <span className="text-sm text-foreground">{getStatusLabel(ticket)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {ticket.detection_confidence ? (
                        <span className="text-sm text-foreground">
                          {(ticket.detection_confidence * 100).toFixed(0)}%
                        </span>
                      ) : (
                        <span className="text-sm text-foreground/40">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {!ticket.detected_intent && (
                          <Button
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleClassify(ticket.id)
                            }}
                          >
                            Classify
                          </Button>
                        )}
                        {ticket.action && ticket.action !== "route" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleTriggerAction(ticket.id)
                            }}
                          >
                            {ticket.action === "auto_resolve" ? "Auto-Resolve" : "Escalate"}
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

