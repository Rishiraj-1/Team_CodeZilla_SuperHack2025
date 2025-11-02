"use client"

import { Github, Book, Shield, ArrowUp } from "lucide-react"
import { motion } from "framer-motion"

export function Footer() {
  const linkVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.5 },
    }),
  }

  return (
    <footer className="border-t border-border/50 glass">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        <div className="grid md:grid-cols-2 gap-12 mb-8">
          {/* Left Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h4 className="font-semibold text-foreground mb-4">AI Ticket Commander</h4>
            <p className="text-sm text-foreground/60 mb-6">
              Autonomous IT helpdesk powered by AI for the SuperHack 2025 hackathon.
            </p>
            <div className="flex gap-4">
              {[
                { icon: Github, label: "GitHub" },
                { icon: Book, label: "Docs" },
                { icon: Shield, label: "Privacy" },
              ].map((item, i) => {
                const Icon = item.icon
                return (
                  <motion.a
                    key={i}
                    href="#"
                    className="w-10 h-10 rounded-full bg-background/50 border border-border hover:border-accent/50 hover:bg-accent/10 flex items-center justify-center transition-all group"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    custom={i}
                    variants={linkVariants}
                    initial="hidden"
                    whileInView="visible"
                  >
                    <Icon className="w-5 h-5 text-foreground/60 group-hover:text-accent" />
                  </motion.a>
                )
              })}
            </div>
          </motion.div>

          {/* Right Section - Scroll to Top */}
          <motion.div
            className="flex justify-end"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="w-12 h-12 rounded-full bg-accent/10 border border-accent/30 hover:bg-accent/20 flex items-center justify-center transition-all group glow-emerald-hover"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <ArrowUp className="w-5 h-5 text-accent" />
            </motion.button>
          </motion.div>
        </div>

        {/* Bottom Border */}
        <div className="pt-8 border-t border-border/50">
          <motion.p
            className="text-center text-sm text-foreground/50"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            © 2025 AI Ticket Commander | Built for SuperHack 2025 by Team CodeZilla
          </motion.p>
        </div>
      </div>
    </footer>
  )
}
