"use client"

import { useState, useEffect } from "react"
import { Search, ChevronRight, BookOpen, Lightbulb, Zap, AlertCircle } from "lucide-react"
import { Input } from "@/components/ui/input"

const KNOWLEDGE_ARTICLES = [
  {
    id: "KB-001",
    title: "How to Reset Your Password",
    category: "Authentication",
    views: 1247,
    helpful: 89,
    updated: "2025-01-10T14:30:00Z",
    content:
      "Step-by-step guide to reset your password if you've forgotten it or need to change it for security purposes.",
    steps: [
      'Go to the login page and click "Forgot Password?"',
      "Enter your email address registered with the account",
      "Check your email for a reset link",
      "Click the link and enter your new password",
      "Log in with your new credentials",
    ],
    tags: ["Password", "Security", "Account"],
    relatedArticles: ["KB-002", "KB-007"],
  },
  {
    id: "KB-002",
    title: "Setting Up Two-Factor Authentication",
    category: "Security",
    views: 892,
    helpful: 94,
    updated: "2025-01-09T10:15:00Z",
    content: "Learn how to enable and configure two-factor authentication (2FA) for enhanced account security.",
    steps: [
      "Go to Account Settings > Security",
      'Click "Enable Two-Factor Authentication"',
      "Download an authenticator app (Google Authenticator, Microsoft Authenticator)",
      "Scan the QR code with your authenticator app",
      "Enter the 6-digit code to confirm",
      "Save backup codes in a secure location",
    ],
    tags: ["2FA", "Security", "Authenticator"],
    relatedArticles: ["KB-001", "KB-009"],
  },
  {
    id: "KB-003",
    title: "Connecting to Corporate VPN",
    category: "Network",
    views: 2134,
    helpful: 91,
    updated: "2025-01-12T16:45:00Z",
    content: "Complete guide for establishing a secure VPN connection to the corporate network.",
    steps: [
      "Download VPN client from IT Portal",
      "Install and launch the VPN application",
      "Enter your username and password",
      'Click "Connect" to establish the connection',
      "Wait for connection confirmation",
      "You're now connected to the corporate network",
    ],
    tags: ["VPN", "Network", "Remote Access"],
    relatedArticles: ["KB-004", "KB-011"],
  },
  {
    id: "KB-004",
    title: "Troubleshooting VPN Connection Issues",
    category: "Network",
    views: 1567,
    helpful: 87,
    updated: "2025-01-11T09:20:00Z",
    content: "Solutions for common VPN connection problems and error messages.",
    steps: [
      "Check your internet connection",
      "Verify your VPN credentials are correct",
      "Try disconnecting and reconnecting",
      "Restart the VPN client application",
      "Check if firewall is blocking the connection",
      "Restart your computer and try again",
      "Contact IT Support if issue persists",
    ],
    tags: ["VPN", "Troubleshooting", "Network"],
    relatedArticles: ["KB-003", "KB-012"],
  },
  {
    id: "KB-005",
    title: "Accessing Shared Network Drives",
    category: "Storage",
    views: 934,
    helpful: 85,
    updated: "2025-01-08T13:00:00Z",
    content: "How to access and navigate shared network drives from your computer.",
    steps: [
      "Open File Explorer",
      'Click "This PC" on the left sidebar',
      'Click "Map network drive"',
      "Enter the network path (ask IT for your path)",
      'Check "Reconnect at sign-in"',
      'Click "Finish" to mount the drive',
      "Access your shared drive from File Explorer",
    ],
    tags: ["Storage", "Network Drives", "File Access"],
    relatedArticles: ["KB-006", "KB-010"],
  },
  {
    id: "KB-006",
    title: "File Backup and Recovery Procedures",
    category: "Storage",
    views: 756,
    helpful: 92,
    updated: "2025-01-07T11:30:00Z",
    content: "Best practices for backing up important files and recovering lost data.",
    steps: [
      "Enable automatic backup in backup settings",
      "Choose files and folders to backup",
      "Select backup frequency (daily/weekly)",
      "To recover: go to Backup & Recovery",
      "Select the restore point you want",
      "Choose files to recover and location",
      "Verify recovered files integrity",
    ],
    tags: ["Backup", "Recovery", "Data Protection"],
    relatedArticles: ["KB-005", "KB-008"],
  },
  {
    id: "KB-007",
    title: "Email Setup and Configuration",
    category: "Email",
    views: 1089,
    helpful: 88,
    updated: "2025-01-13T15:45:00Z",
    content: "Guide for setting up email clients and configuring email accounts.",
    steps: [
      "Open Outlook or your preferred email client",
      "Go to File > Add Account",
      "Enter your email address",
      "Enter password when prompted",
      "Wait for auto-configuration to complete",
      "Verify your inbox is loading correctly",
      "Configure signature and other preferences",
    ],
    tags: ["Email", "Outlook", "Configuration"],
    relatedArticles: ["KB-001", "KB-008"],
  },
  {
    id: "KB-008",
    title: "Fixing Email Sync Issues",
    category: "Email",
    views: 678,
    helpful: 90,
    updated: "2025-01-06T08:15:00Z",
    content: "Solutions for email synchronization problems across devices.",
    steps: [
      "Check your internet connection",
      "Verify email credentials are correct",
      "Restart your email client",
      "Check email server status",
      "Clear cache and temporary files",
      "Re-add your email account",
      "Update to the latest email client version",
    ],
    tags: ["Email", "Troubleshooting", "Sync"],
    relatedArticles: ["KB-007", "KB-009"],
  },
  {
    id: "KB-009",
    title: "Password Policy Requirements",
    category: "Security",
    views: 523,
    helpful: 86,
    updated: "2025-01-14T12:00:00Z",
    content: "Understanding password requirements and security policies.",
    steps: [
      "Minimum 12 characters required",
      "Include uppercase letters (A-Z)",
      "Include lowercase letters (a-z)",
      "Include numbers (0-9)",
      "Include special characters (!@#$%)",
      "Change password every 90 days",
      "Cannot reuse last 5 passwords",
    ],
    tags: ["Password", "Security Policy", "Compliance"],
    relatedArticles: ["KB-001", "KB-002"],
  },
  {
    id: "KB-010",
    title: "Software Installation and Updates",
    category: "Software",
    views: 1342,
    helpful: 84,
    updated: "2025-01-05T10:30:00Z",
    content: "How to install approved software and keep it updated.",
    steps: [
      "Request software from IT Portal",
      "Wait for approval from your manager",
      "Download installer from approved sources",
      "Run the installer with admin rights",
      "Follow on-screen instructions",
      "Enable automatic updates",
      "Restart your computer if prompted",
    ],
    tags: ["Software", "Installation", "Updates"],
    relatedArticles: ["KB-011", "KB-012"],
  },
  {
    id: "KB-011",
    title: "Printer Setup and Troubleshooting",
    category: "Hardware",
    views: 445,
    helpful: 89,
    updated: "2025-01-04T14:20:00Z",
    content: "Adding printers to your system and resolving common printing issues.",
    steps: [
      "Go to Settings > Devices > Printers",
      'Click "Add a printer"',
      "Select your printer from the list",
      "Install printer drivers if needed",
      "Set as default printer (optional)",
      "Test print a document",
      "Configure print quality and other options",
    ],
    tags: ["Printer", "Hardware", "Setup"],
    relatedArticles: ["KB-010", "KB-012"],
  },
  {
    id: "KB-012",
    title: "Getting Help from IT Support",
    category: "Support",
    views: 834,
    helpful: 87,
    updated: "2025-01-03T09:45:00Z",
    content: "How to contact IT support and submit help tickets effectively.",
    steps: [
      "Visit the IT Portal at portal.company.com",
      'Click "Submit New Ticket"',
      "Select your issue category",
      "Provide detailed description",
      "Attach screenshots if relevant",
      "Include error messages if applicable",
      "Submit and track your ticket status",
    ],
    tags: ["Support", "Tickets", "Help"],
    relatedArticles: ["KB-001", "KB-004"],
  },
]

export function KnowledgeBasePage() {
  const [articles, setArticles] = useState(KNOWLEDGE_ARTICLES)
  const [filteredArticles, setFilteredArticles] = useState(KNOWLEDGE_ARTICLES)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")

  const categories = ["all", ...new Set(KNOWLEDGE_ARTICLES.map((a) => a.category))]

  useEffect(() => {
    let result = articles
    if (searchTerm) {
      result = result.filter(
        (a) =>
          a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          a.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
          a.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase())),
      )
    }
    if (selectedCategory !== "all") {
      result = result.filter((a) => a.category === selectedCategory)
    }
    setFilteredArticles(result)
  }, [searchTerm, selectedCategory, articles])

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-2">Knowledge Base</h1>
          <p className="text-foreground/60">Find answers to common questions and troubleshooting guides</p>
        </div>

        {/* Search */}
        <div className="mb-8 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
          <Input
            placeholder="Search knowledge base..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 py-6 rounded-xl"
          />
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-full transition-colors text-sm font-medium ${
                selectedCategory === category
                  ? "bg-accent text-accent-foreground"
                  : "bg-foreground/10 text-foreground/70 hover:bg-foreground/20"
              }`}
            >
              {category === "all" ? "All Articles" : category}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {filteredArticles.map((article) => (
            <div
              key={article.id}
              className="rounded-xl border border-border bg-background/50 backdrop-blur hover:bg-background/70 transition-colors p-6 cursor-pointer hover:border-accent/50 group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center group-hover:bg-accent/30 transition-colors">
                  <BookOpen className="w-5 h-5 text-accent" />
                </div>
                <span className="text-xs text-foreground/50">{article.id}</span>
              </div>

              <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-accent transition-colors">
                {article.title}
              </h3>

              <p className="text-sm text-foreground/60 mb-4 line-clamp-2">{article.content}</p>

              <div className="flex flex-wrap gap-2 mb-4">
                {article.tags.slice(0, 2).map((tag) => (
                  <span key={tag} className="text-xs px-2 py-1 rounded bg-foreground/10 text-foreground/70">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="border-t border-border pt-4 flex items-center justify-between text-xs text-foreground/50">
                <div className="flex gap-4">
                  <span>{article.views.toLocaleString()} views</span>
                  <span>{article.helpful}% helpful</span>
                </div>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>

        {filteredArticles.length === 0 && (
          <div className="text-center py-12">
            <AlertCircle className="w-12 h-12 text-foreground/30 mx-auto mb-4" />
            <p className="text-foreground/60">No articles found matching your search</p>
          </div>
        )}

        {/* Quick Links */}
        <div className="mt-12 pt-12 border-t border-border">
          <h2 className="text-2xl font-bold text-foreground mb-6">Still Need Help?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-xl border border-border bg-background/50 backdrop-blur p-6">
              <Lightbulb className="w-8 h-8 text-accent mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Browse by Category</h3>
              <p className="text-sm text-foreground/60">Explore articles organized by topic</p>
            </div>
            <div className="rounded-xl border border-border bg-background/50 backdrop-blur p-6">
              <Zap className="w-8 h-8 text-accent mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Popular Articles</h3>
              <p className="text-sm text-foreground/60">Check out the most viewed resources</p>
            </div>
            <div className="rounded-xl border border-border bg-background/50 backdrop-blur p-6">
              <AlertCircle className="w-8 h-8 text-accent mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Contact Support</h3>
              <p className="text-sm text-foreground/60">Submit a ticket if you need assistance</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
