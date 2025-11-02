"use client"

import { Header } from "@/components/header"
import { MetricsSection } from "@/components/metrics-section"
import { Footer } from "@/components/footer"

export default function MetricsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <div className="pt-20">
        <MetricsSection />
      </div>
      <Footer />
    </div>
  )
}
