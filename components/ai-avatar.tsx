"use client"

import { useRef, useState, useMemo } from "react"
import { motion } from "framer-motion"

interface AIAvatarProps {
  mousePos: { x: number; y: number }
}

export function AIAvatar({ mousePos }: AIAvatarProps) {
  const [isHovered, setIsHovered] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const { parallaxX, parallaxY } = useMemo(() => {
    if (typeof window === 'undefined') {
      return { parallaxX: 0, parallaxY: 0 }
    }
    return {
      parallaxX: (mousePos.x - window.innerWidth / 2) * 0.02,
      parallaxY: (mousePos.y - window.innerHeight / 2) * 0.02,
    }
  }, [mousePos.x, mousePos.y])

  return (
    <div
      ref={containerRef}
      className="relative w-64 h-64 md:w-80 md:h-80 cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Outer Glow Ring */}
      <motion.div
        className="absolute inset-0 rounded-full border-2 border-accent/30 glow-emerald"
        animate={{
          rotate: 360,
          borderColor: isHovered ? "rgba(0, 230, 168, 0.6)" : "rgba(0, 230, 168, 0.3)",
        }}
        transition={{ duration: 8, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
        style={{
          x: parallaxX,
          y: parallaxY,
        }}
      />

      {/* Middle Orbital Ring */}
      <motion.div
        className="absolute inset-8 rounded-full border border-accent/20"
        animate={{
          rotate: -360,
          borderColor: isHovered ? "rgba(0, 230, 168, 0.4)" : "rgba(0, 230, 168, 0.2)",
        }}
        transition={{ duration: 12, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
        style={{
          x: parallaxX * 0.5,
          y: parallaxY * 0.5,
        }}
      />

      {/* Inner Core with gradient */}
      <motion.div
        className="absolute inset-16 rounded-full bg-gradient-to-br from-accent/30 to-accent/10 backdrop-blur-xl flex items-center justify-center glow-emerald"
        animate={{
          scale: isHovered ? 1.1 : 1,
          boxShadow: isHovered
            ? "0 0 40px rgba(0, 230, 168, 0.6), inset 0 0 40px rgba(0, 230, 168, 0.2)"
            : "0 0 20px rgba(0, 230, 168, 0.4), inset 0 0 20px rgba(0, 230, 168, 0.1)",
        }}
        transition={{ duration: 0.3 }}
        style={{
          x: parallaxX * 0.3,
          y: parallaxY * 0.3,
        }}
      >
        {/* Brain/AI Icon */}
        <motion.div
          className="text-6xl"
          animate={{
            scale: isHovered ? [1, 1.1, 1] : 1,
          }}
          transition={{
            duration: 2,
            repeat: isHovered ? Number.POSITIVE_INFINITY : 0,
          }}
        >
          ⚡
        </motion.div>
      </motion.div>

      {/* Floating Circuit Lines */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 320 320">
        <motion.circle
          cx="160"
          cy="160"
          r="120"
          fill="none"
          stroke="url(#gradient)"
          strokeWidth="2"
          opacity="0.2"
          animate={{
            strokeDashoffset: isHovered ? 0 : 754,
          }}
          transition={{ duration: 2 }}
          strokeDasharray="754"
        />
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(0, 230, 168, 0.5)" />
            <stop offset="100%" stopColor="rgba(0, 230, 168, 0.1)" />
          </linearGradient>
        </defs>
      </svg>

      {/* Pulsing dots around avatar */}
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 bg-accent rounded-full"
          style={{
            left: `calc(50% + ${120 * Math.cos((i * Math.PI) / 4)}px)`,
            top: `calc(50% + ${120 * Math.sin((i * Math.PI) / 4)}px)`,
          }}
          animate={{
            scale: isHovered ? [1, 1.5, 1] : 1,
            opacity: isHovered ? [0.3, 1, 0.3] : 0.3,
          }}
          transition={{
            duration: 2,
            delay: i * 0.1,
            repeat: Number.POSITIVE_INFINITY,
          }}
        />
      ))}

      {/* Wave Motion on Hover */}
      {isHovered && (
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-accent/50"
          initial={{ scale: 0.8, opacity: 1 }}
          animate={{ scale: 1.4, opacity: 0 }}
          transition={{ duration: 0.8, repeat: Number.POSITIVE_INFINITY }}
        />
      )}

      {/* Holographic effect text */}
      <motion.div
        className="absolute -bottom-16 left-1/2 -translate-x-1/2 text-center"
        animate={{
          opacity: isHovered ? 1 : 0.5,
        }}
      >
        <p className="text-sm font-semibold text-accent">AI Assistant Ready</p>
        <p className="text-xs text-foreground/60">Hover to interact</p>
      </motion.div>
    </div>
  )
}
