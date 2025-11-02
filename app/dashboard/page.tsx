"use client"

import { Header } from "@/components/header"
import { DashboardSection } from "@/components/dashboard-section"
import { Footer } from "@/components/footer"

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <div className="pt-20">
        <DashboardSection />
      </div>
      <Footer />
    </div>
  )
}
