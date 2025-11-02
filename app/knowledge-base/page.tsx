"use client"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { KnowledgeBasePage } from "@/components/knowledge-base-page-api"

export default function KnowledgeBasePageComponent() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <div className="pt-20">
        <KnowledgeBasePage />
      </div>
      <Footer />
    </div>
  )
}
