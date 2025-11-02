"use client"

import { useEffect, useState } from "react"
import { TrendingUp, Zap, Brain, Loader2 } from "lucide-react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { PerformanceChart } from "./performance-chart"
import { api } from "@/lib/api"

export function MetricsSection() {
  const [isInView, setIsInView] = useState(false)
  const [metrics, setMetrics] = useState({
    total_tickets: 0,
    auto_resolved: 0,
    escalated: 0,
    route_to_human: 0,
    avg_confidence: 0,
    sla_saved_hours: 0,
    kb_growth: "0%",
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const section = document.getElementById("metrics")
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsInView(true)
      },
      { threshold: 0.1 },
    )

    if (section) observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setLoading(true)
        const data = await api.getMetrics()
        setMetrics(data)
      } catch (err) {
        console.error("Error fetching metrics:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchMetrics()
    
    // Refresh metrics every 30 seconds
    const interval = setInterval(fetchMetrics, 30000)
    return () => clearInterval(interval)
  }, [])

  const metricsData = [
    {
      title: "SLA Savings",
      value: `${metrics.sla_saved_hours.toFixed(1)} hrs`,
      subtitle: "saved per day",
      icon: Zap,
      gradient: "from-accent/20 to-accent/5",
    },
    {
      title: "Resolution Rate",
      value: metrics.total_tickets > 0
        ? `${((metrics.auto_resolved / metrics.total_tickets) * 100).toFixed(1)}%`
        : "0%",
      subtitle: "auto-resolved",
      icon: TrendingUp,
      gradient: "from-purple-500/20 to-purple-500/5",
    },
    {
      title: "Knowledge Growth",
      value: metrics.kb_growth,
      subtitle: "this month",
      icon: Brain,
      gradient: "from-blue-500/20 to-blue-500/5",
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7 },
    },
  }

  return (
    <section id="metrics" className="py-20 px-4 md:px-6 max-w-7xl mx-auto">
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
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.6 }}
          >
            Performance Metrics
          </motion.h2>
          <motion.p
            className="text-lg text-foreground/60 max-w-2xl"
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Real-time insights into AI-powered ticket resolution performance
          </motion.p>
        </div>

        {/* Metrics Cards */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-accent" />
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
          >
            {metricsData.map((metric, index) => {
              const Icon = metric.icon
              return (
                <motion.div key={index} variants={itemVariants}>
                  <Card className="glass-border backdrop-blur-md border-accent/20 hover:border-accent/40 transition-all">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <CardTitle className="text-sm font-medium text-foreground/70">
                          {metric.title}
                        </CardTitle>
                        <div className={`p-2 rounded-lg bg-gradient-to-br ${metric.gradient}`}>
                          <Icon className="w-5 h-5 text-accent" />
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-3xl font-bold text-foreground mb-1">{metric.value}</p>
                      <p className="text-sm text-foreground/60">{metric.subtitle}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              )
            })}
          </motion.div>
        )}

        {/* Performance Chart */}
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          <PerformanceChart metrics={metrics} />
        </motion.div>
      </motion.div>
    </section>
  )
}

