"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export function AboutSection() {
  const [isInView, setIsInView] = useState(false)

  useEffect(() => {
    const section = document.getElementById("about")
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsInView(true)
      },
      { threshold: 0.1 },
    )

    if (section) observer.observe(section)
    return () => observer.disconnect()
  }, [])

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
    <section id="about" className="py-20 px-4 md:px-6 max-w-7xl mx-auto">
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
            About AI Ticket Commander
          </motion.h2>
          <motion.p
            className="text-lg text-foreground/60 max-w-3xl leading-relaxed"
            variants={itemVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
          >
            Built by Team CodeZilla for SuperHack 2025 — AI Ticket Commander is a next-generation intelligent ticketing
            system that automates repetitive IT tasks using advanced LLMs, FAISS-powered similarity search, and
            Firestore-based workflow orchestration. Designed to reduce support ticket resolution time while continuously
            learning from every interaction.
          </motion.p>
        </div>

        {/* Features Grid */}
        <motion.div
          className="grid md:grid-cols-3 gap-6 mb-12"
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
        >
          {[
            {
              title: "AI Classification",
              desc: "Automatically categorizes tickets with 95%+ accuracy using advanced NLP",
            },
            {
              title: "FAISS Search",
              desc: "Vector similarity search for finding relevant historical resolutions instantly",
            },
            {
              title: "Real-time Updates",
              desc: "Live dashboard with Firestore integration for instant status synchronization",
            },
          ].map((feature, i) => (
            <motion.div key={i} variants={itemVariants}>
              <Card className="glass glow-emerald border-border/50 hover:border-accent/30 transition-all hover:shadow-lg hover:shadow-accent/20">
                <CardHeader>
                  <CardTitle className="text-lg text-accent">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-foreground/70">{feature.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Tech Stack */}
        <motion.div variants={itemVariants} initial="hidden" animate={isInView ? "visible" : "hidden"}>
          <Card className="glass glow-emerald border-border/50 hover:border-accent/30 transition-all hover:shadow-lg hover:shadow-accent/20">
            <CardHeader>
              <CardTitle>Technology Stack</CardTitle>
              <CardDescription>Built with cutting-edge technologies</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-semibold text-foreground mb-4">Frontend</h4>
                  <ul className="space-y-2 text-sm text-foreground/70">
                    <li>• Next.js 16 + React 19</li>
                    <li>• Tailwind CSS v4</li>
                    <li>• Framer Motion animations</li>
                    <li>• Recharts for visualization</li>
                    <li>• Lucide React icons</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-foreground mb-4">Backend & AI</h4>
                  <ul className="space-y-2 text-sm text-foreground/70">
                    <li>• Firebase Firestore (real-time)</li>
                    <li>• FAISS vector search</li>
                    <li>• Advanced LLMs</li>
                    <li>• Workflow orchestration</li>
                    <li>• Continuous learning system</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </section>
  )
}
