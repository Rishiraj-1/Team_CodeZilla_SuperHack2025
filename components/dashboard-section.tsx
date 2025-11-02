"use client"

import { useEffect, useState } from "react"
import { Search } from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TicketTable } from "./ticket-table"
import { AutomationChart } from "./automation-chart"

export function DashboardSection() {
  const [isInView, setIsInView] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState([
    { title: "VPN Connection Timeout", matches: "94% match" },
    { title: "Password Reset Procedure", matches: "87% match" },
    { title: "Email Configuration Error", matches: "81% match" },
  ])

  useEffect(() => {
    const section = document.getElementById("dashboard")
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsInView(true)
      },
      { threshold: 0.1 },
    )

    if (section) observer.observe(section)
    return () => observer.disconnect()
  }, [])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    // Simulated FAISS vector similarity search
    const allResults = [
      { title: "VPN Connection Timeout", matches: "94% match", relevance: 0.94 },
      { title: "Password Reset Procedure", matches: "87% match", relevance: 0.87 },
      { title: "Email Configuration Error", matches: "81% match", relevance: 0.81 },
      { title: "Network Connectivity Issues", matches: "76% match", relevance: 0.76 },
      { title: "Authentication Failures", matches: "72% match", relevance: 0.72 },
    ]

    if (query.length === 0) {
      setSearchResults(allResults.slice(0, 3))
    } else {
      const filtered = allResults
        .filter((r) => r.title.toLowerCase().includes(query.toLowerCase()))
        .sort((a, b) => b.relevance - a.relevance)
      setSearchResults(filtered.slice(0, 3))
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  }

  return (
    <section id="dashboard" className="py-20 px-4 md:px-6 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.8 }}
        className="space-y-12"
      >
        {/* Section Header */}
        <div className="mb-12">
          <motion.h2
            className="text-4xl md:text-5xl font-bold mb-4 text-foreground"
            variants={itemVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
          >
            AI Command Center
          </motion.h2>
          <motion.p
            className="text-lg text-foreground/60 max-w-2xl"
            variants={itemVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
          >
            Monitor tickets, automation status, and SLA metrics in real time.
          </motion.p>
        </div>

        {/* Main Dashboard Grid */}
        <motion.div
          className="grid md:grid-cols-2 gap-8 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          {/* Live Ticket Queue */}
          <motion.div variants={itemVariants}>
            <Card className="glass glow-emerald border-border/50 hover:border-accent/30 transition-all hover:shadow-lg hover:shadow-accent/20">
              <CardHeader>
                <CardTitle className="text-xl">Live Ticket Queue</CardTitle>
                <CardDescription>Auto-updating from Firestore</CardDescription>
              </CardHeader>
              <CardContent>
                <TicketTable />
              </CardContent>
            </Card>
          </motion.div>

          {/* Automation Activity */}
          <motion.div variants={itemVariants}>
            <Card className="glass glow-emerald border-border/50 hover:border-accent/30 transition-all hover:shadow-lg hover:shadow-accent/20">
              <CardHeader>
                <CardTitle className="text-xl">Automation Activity</CardTitle>
                <CardDescription>Auto-resolved vs Escalated tickets</CardDescription>
              </CardHeader>
              <CardContent>
                <AutomationChart />
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Knowledge Base Search */}
        <motion.div variants={itemVariants} initial="hidden" animate={isInView ? "visible" : "hidden"}>
          <Card className="glass glow-emerald border-border/50 hover:border-accent/30 transition-all hover:shadow-lg hover:shadow-accent/20">
            <CardHeader>
              <CardTitle className="text-xl">Knowledge Base Search</CardTitle>
              <CardDescription>Find previous resolutions using vector similarity search (FAISS)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-accent/60" />
                <motion.input
                  type="text"
                  placeholder="Search issue or resolution..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-background/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent/50 text-foreground placeholder:text-foreground/40 transition-all"
                  whileFocus={{ scale: 1.02 }}
                />
              </div>
              <div className="mt-6 space-y-3">
                {searchResults.map((item, i) => (
                  <motion.div
                    key={i}
                    className="p-3 bg-background/30 rounded-lg border border-border hover:border-accent/50 cursor-pointer transition-all"
                    whileHover={{ scale: 1.02, borderColor: "rgba(0, 230, 168, 0.5)" }}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <p className="font-medium text-foreground text-sm">{item.title}</p>
                    <p className="text-xs text-accent">{item.matches}</p>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </section>
  )
}
