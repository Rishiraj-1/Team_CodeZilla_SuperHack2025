"use client"

import { useEffect, useState } from "react"
import { AlertCircle, CheckCircle, Clock } from "lucide-react"

export function TicketTable() {
  const [tickets, setTickets] = useState<any[]>([])

  useEffect(() => {
    // Simulate real-time data updates
    const mockTickets = [
      { id: "TKT-001", summary: "VPN Connection Failed", priority: "High", intent: "Network", status: "Resolving" },
      { id: "TKT-002", summary: "Password Reset Request", priority: "Medium", intent: "Auth", status: "Resolved" },
      { id: "TKT-003", summary: "Printer Not Responding", priority: "Low", intent: "Hardware", status: "Escalated" },
      { id: "TKT-004", summary: "Email Sync Issue", priority: "High", intent: "Email", status: "Resolving" },
      { id: "TKT-005", summary: "Software License Expired", priority: "Medium", intent: "License", status: "Resolved" },
    ]
    setTickets(mockTickets)

    // Simulate updates every 5s
    const interval = setInterval(() => {
      setTickets((prev) =>
        prev.map((t, i) =>
          i === 0 ? { ...t, status: ["Resolving", "Resolved", "Escalated"][Math.floor(Math.random() * 3)] } : t,
        ),
      )
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Resolved":
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case "Resolving":
        return <Clock className="w-4 h-4 text-accent" />
      case "Escalated":
        return <AlertCircle className="w-4 h-4 text-red-500" />
      default:
        return null
    }
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left py-2 px-2 text-foreground/60 font-semibold">ID</th>
            <th className="text-left py-2 px-2 text-foreground/60 font-semibold">Summary</th>
            <th className="text-left py-2 px-2 text-foreground/60 font-semibold">Priority</th>
            <th className="text-left py-2 px-2 text-foreground/60 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="border-b border-border/50 hover:bg-accent/5 transition-colors">
              <td className="py-3 px-2 font-mono text-accent text-xs">{ticket.id}</td>
              <td className="py-3 px-2 text-foreground/80">{ticket.summary}</td>
              <td className="py-3 px-2">
                <span
                  className={`text-xs font-semibold px-2 py-1 rounded ${
                    ticket.priority === "High"
                      ? "bg-red-500/20 text-red-300"
                      : ticket.priority === "Medium"
                        ? "bg-yellow-500/20 text-yellow-300"
                        : "bg-blue-500/20 text-blue-300"
                  }`}
                >
                  {ticket.priority}
                </span>
              </td>
              <td className="py-3 px-2 flex items-center gap-2">
                {getStatusIcon(ticket.status)}
                <span className="text-foreground/80 text-xs">{ticket.status}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
