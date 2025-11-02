import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/lib/auth"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "AI Ticket Commander | Autonomous IT Helpdesk",
  description:
    "AI-driven IT Service Desk dashboard that autonomously classifies, routes, and resolves support tickets in real time.",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='40' fill='%2300E6A8'/><circle cx='50' cy='50' r='30' fill='%230A0A0A'/><circle cx='50' cy='50' r='20' fill='%2300E6A8'/></svg>"
        />
      </head>
      <body className={`font-sans antialiased dark bg-background text-foreground`}>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  )
}
