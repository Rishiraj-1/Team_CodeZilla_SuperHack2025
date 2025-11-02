"use client"

import { useState, useEffect } from "react"
import { Search, ChevronRight, AlertCircle, CheckCircle, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const SAMPLE_TICKETS = [
  {
    id: "TKT-001",
    title: "VPN Connection Failed",
    description: "Unable to connect to corporate VPN from remote location. Connection times out after 30 seconds.",
    priority: "High",
    status: "Resolved",
    category: "Network",
    created: "2025-01-15T09:30:00Z",
    resolved: "2025-01-15T10:45:00Z",
    ai_confidence: 98,
    resolution: "Reset VPN credentials and updated network settings. User was able to reconnect successfully.",
    assignee: "AI Bot - Network",
  },
  {
    id: "TKT-002",
    title: "Password Reset Request",
    description: "Employee locked out of account after 5 failed login attempts. Needs immediate password reset.",
    priority: "High",
    status: "Resolved",
    category: "Authentication",
    created: "2025-01-15T08:15:00Z",
    resolved: "2025-01-15T08:22:00Z",
    ai_confidence: 99,
    resolution: "Initiated automated password reset workflow. Temporary password sent to registered email.",
    assignee: "AI Bot - Security",
  },
  {
    id: "TKT-003",
    title: "Printer Not Responding",
    description: "Network printer on 3rd floor not responding to print jobs. Error: Printer offline.",
    priority: "Medium",
    status: "Resolved",
    category: "Hardware",
    created: "2025-01-15T07:45:00Z",
    resolved: "2025-01-15T07:58:00Z",
    ai_confidence: 95,
    resolution: "Sent power reset command to printer. Device rebooted and now accepting jobs.",
    assignee: "AI Bot - Hardware",
  },
  {
    id: "TKT-004",
    title: "Email Sync Issue",
    description: 'Outlook not syncing emails. Last sync was 2 days ago. User receiving error: "Sync failed".',
    priority: "High",
    status: "Resolving",
    category: "Email",
    created: "2025-01-15T11:20:00Z",
    resolved: null,
    ai_confidence: 87,
    resolution: "Rebuilding email cache. Estimated resolution time: 15 minutes.",
    assignee: "AI Bot - Email Services",
  },
  {
    id: "TKT-005",
    title: "Software License Expired",
    description: "Adobe Creative Suite license expired. Users unable to access design tools.",
    priority: "Medium",
    status: "Escalated",
    category: "License Management",
    created: "2025-01-15T10:00:00Z",
    resolved: null,
    ai_confidence: 72,
    resolution: "Escalated to IT Manager for license renewal approval. Awaiting budget authorization.",
    assignee: "Human - IT Manager",
  },
  {
    id: "TKT-006",
    title: "Slow Application Performance",
    description: "CRM application running very slowly, taking 30+ seconds to load data.",
    priority: "High",
    status: "Resolving",
    category: "Application",
    created: "2025-01-15T09:00:00Z",
    resolved: null,
    ai_confidence: 68,
    resolution: "Analyzing database query logs. Identified missing index on transactions table.",
    assignee: "AI Bot - Database",
  },
  {
    id: "TKT-007",
    title: "Two-Factor Authentication Setup",
    description: "New employee needs 2FA configured for secure access to company portal.",
    priority: "Low",
    status: "Resolved",
    category: "Security",
    created: "2025-01-15T06:30:00Z",
    resolved: "2025-01-15T06:40:00Z",
    ai_confidence: 100,
    resolution: "Configured Microsoft Authenticator for 2FA. QR code provided to user.",
    assignee: "AI Bot - Security",
  },
  {
    id: "TKT-008",
    title: "Duplicate Files in Shared Drive",
    description: "Shared drive has accumulated many duplicate files. Need to clean up and organize.",
    priority: "Low",
    status: "Resolved",
    category: "Storage",
    created: "2025-01-15T05:15:00Z",
    resolved: "2025-01-15T05:45:00Z",
    ai_confidence: 85,
    resolution: "Scanned drive and removed 2.3GB of duplicate files. Organized remaining files by date.",
    assignee: "AI Bot - Storage Management",
  },
]

export function TicketsPage() {
  const [tickets, setTickets] = useState(SAMPLE_TICKETS)
  const [filteredTickets, setFilteredTickets] = useState(SAMPLE_TICKETS)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")

  useEffect(() => {
    let result = tickets
    if (searchTerm) {
      result = result.filter(
        (t) =>
          t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          t.id.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }
    if (filterStatus !== "all") {
      result = result.filter((t) => t.status === filterStatus)
    }
    setFilteredTickets(result)
  }, [searchTerm, filterStatus, tickets])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Resolved":
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case "Resolving":
        return <Clock className="w-5 h-5 text-blue-500" />
      case "Escalated":
        return <AlertCircle className="w-5 h-5 text-red-500" />
      default:
        return <Clock className="w-5 h-5 text-foreground/40" />
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-red-500/20 text-red-300"
      case "Medium":
        return "bg-yellow-500/20 text-yellow-300"
      case "Low":
        return "bg-blue-500/20 text-blue-300"
      default:
        return "bg-foreground/10 text-foreground/60"
    }
  }

  const stats = {
    total: tickets.length,
    resolved: tickets.filter((t) => t.status === "Resolved").length,
    resolving: tickets.filter((t) => t.status === "Resolving").length,
    escalated: tickets.filter((t) => t.status === "Escalated").length,
    avgConfidence: Math.round(tickets.reduce((sum, t) => sum + t.ai_confidence, 0) / tickets.length),
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-2">Support Tickets</h1>
          <p className="text-foreground/60">View and manage all support tickets across your organization</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="rounded-xl border border-border bg-background/50 backdrop-blur p-4">
            <p className="text-sm text-foreground/60 mb-1">Total Tickets</p>
            <p className="text-2xl font-bold text-foreground">{stats.total}</p>
          </div>
          <div className="rounded-xl border border-border bg-background/50 backdrop-blur p-4">
            <p className="text-sm text-foreground/60 mb-1">Resolved</p>
            <p className="text-2xl font-bold text-green-400">{stats.resolved}</p>
          </div>
          <div className="rounded-xl border border-border bg-background/50 backdrop-blur p-4">
            <p className="text-sm text-foreground/60 mb-1">Resolving</p>
            <p className="text-2xl font-bold text-blue-400">{stats.resolving}</p>
          </div>
          <div className="rounded-xl border border-border bg-background/50 backdrop-blur p-4">
            <p className="text-sm text-foreground/60 mb-1">Escalated</p>
            <p className="text-2xl font-bold text-red-400">{stats.escalated}</p>
          </div>
          <div className="rounded-xl border border-border bg-background/50 backdrop-blur p-4">
            <p className="text-sm text-foreground/60 mb-1">Avg AI Confidence</p>
            <p className="text-2xl font-bold text-accent">{stats.avgConfidence}%</p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
            <Input
              placeholder="Search tickets by ID or title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 py-6 rounded-xl"
            />
          </div>
          <div className="flex gap-2">
            {["all", "Resolved", "Resolving", "Escalated"].map((status) => (
              <Button
                key={status}
                onClick={() => setFilterStatus(status)}
                variant={filterStatus === status ? "default" : "outline"}
                className={filterStatus === status ? "bg-accent hover:bg-accent/90" : ""}
              >
                {status === "all" ? "All" : status}
              </Button>
            ))}
          </div>
        </div>

        {/* Tickets List */}
        <div className="space-y-4">
          {filteredTickets.map((ticket) => (
            <div
              key={ticket.id}
              className="rounded-xl border border-border bg-background/50 backdrop-blur hover:bg-background/70 transition-colors p-6 cursor-pointer hover:border-accent/50"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="mt-1">{getStatusIcon(ticket.status)}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-xs font-mono text-accent">{ticket.id}</span>
                      <span className={`text-xs font-semibold px-2 py-1 rounded ${getPriorityColor(ticket.priority)}`}>
                        {ticket.priority}
                      </span>
                      <span className="text-xs px-2 py-1 rounded bg-foreground/10 text-foreground/70">
                        {ticket.category}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-1">{ticket.title}</h3>
                    <p className="text-sm text-foreground/60 mb-3">{ticket.description}</p>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs text-foreground/50">
                      <span>Assignee: {ticket.assignee}</span>
                      <span>•</span>
                      <span>AI Confidence: {ticket.ai_confidence}%</span>
                      {ticket.resolved && (
                        <>
                          <span>•</span>
                          <span>
                            Resolved in{" "}
                            {Math.round(
                              (new Date(ticket.resolved).getTime() - new Date(ticket.created).getTime()) / 60000,
                            )}{" "}
                            min
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-foreground/40 mt-1" />
              </div>
              <div className="border-t border-border pt-4 mt-4">
                <p className="text-sm text-foreground/60 mb-2">Resolution:</p>
                <p className="text-sm text-foreground/80">{ticket.resolution}</p>
              </div>
            </div>
          ))}
        </div>

        {filteredTickets.length === 0 && (
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-foreground/30 mx-auto mb-4" />
            <p className="text-foreground/60">No tickets found</p>
          </div>
        )}
      </div>
    </div>
  )
}
