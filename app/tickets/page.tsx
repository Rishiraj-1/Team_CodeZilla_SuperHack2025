"use client"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { TicketsPage } from "@/components/tickets-page-api"

export default function TicketsPageComponent() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <div className="pt-20">
        <TicketsPage />
      </div>
      <Footer />
    </div>
  )
}
