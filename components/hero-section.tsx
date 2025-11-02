"use client"

import { useEffect, useState } from "react"
import { ArrowDown, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AIAvatar } from "./ai-avatar"

export function HeroSection() {
  const [scrollY, setScrollY] = useState(0)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY)
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY })
    }

    window.addEventListener("scroll", handleScroll)
    window.addEventListener("mousemove", handleMouseMove)
    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("mousemove", handleMouseMove)
    }
  }, [])

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Video Background with Overlay */}
      <div className="absolute inset-0">
        <video autoPlay muted loop className="absolute inset-0 w-full h-full object-cover opacity-20">
          <source
            src="https://assets.mixkit.co/videos/preview/mixkit-digital-background-with-hexagonal-grid-25221-large.mp4"
            type="video/mp4"
          />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-background/50" />
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full opacity-30"
          style={{
            backgroundImage: "radial-gradient(circle at 50% 50%, rgba(0, 230, 168, 0.15) 0%, transparent 50%)",
            transform: `translateY(${scrollY * 0.5}px)`,
          }}
        />
      </div>

      {/* Animated grid background */}
      <div className="absolute inset-0 opacity-10">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(0, 230, 168, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 230, 168, 0.1) 1px, transparent 1px)",
            backgroundSize: "50px 50px",
          }}
        />
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-accent rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 6}s`,
              opacity: Math.random() * 0.5 + 0.3,
            }}
          />
        ))}
      </div>

      {/* Content Container */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 flex flex-col lg:flex-row items-center justify-between gap-12">
        {/* Left Side - Text */}
        <div className="flex-1 text-center lg:text-left">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/20 mb-8 animate-slide-down-fade">
            <Sparkles className="w-4 h-4 text-accent" />
            <span className="text-sm font-medium text-accent">Powered by Advanced AI & Vector Search</span>
          </div>

          {/* Main Title */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 animate-slide-down-fade text-balance leading-tight">
            <span className="bg-gradient-to-r from-foreground via-accent to-foreground bg-clip-text text-transparent animate-gradient-shift">
              Autonomous IT Helpdesk
            </span>
            <span className="block text-foreground">Powered by AI</span>
          </h1>

          {/* Subtitle */}
          <p className="text-lg md:text-xl text-foreground/70 mb-12 max-w-2xl animate-slide-up-fade leading-relaxed">
            Resolve repetitive tickets instantly, boost SLA performance, and empower your support engineers with
            AI-driven automation and continuous learning.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 animate-slide-up-fade">
            <Button
              size="lg"
              className="bg-accent hover:bg-accent/90 text-accent-foreground rounded-full font-semibold text-base glow-emerald-hover"
              onClick={() => document.getElementById("dashboard")?.scrollIntoView({ behavior: "smooth" })}
            >
              Try Live Demo
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full font-semibold text-base border-accent/30 hover:border-accent hover:bg-accent/5 bg-transparent"
              onClick={() => document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })}
            >
              View Project
            </Button>
          </div>
        </div>

        {/* Right Side - AI Avatar */}
        <div className="flex-1 flex items-center justify-center">
          <AIAvatar mousePos={mousePos} />
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <ArrowDown className="w-6 h-6 text-accent/60" />
      </div>
    </section>
  )
}
