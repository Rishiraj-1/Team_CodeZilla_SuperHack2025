"use client"

import { useState, useEffect } from "react"
import { Search, ChevronRight, BookOpen, Lightbulb, Zap, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { api, type KBSearchResult } from "@/lib/api"

export function KnowledgeBasePage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [results, setResults] = useState<KBSearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)

  useEffect(() => {
    if (searchTerm.length > 0) {
      const timeoutId = setTimeout(() => {
        handleSearch(searchTerm)
      }, 500)
      return () => clearTimeout(timeoutId)
    } else {
      setResults([])
      setHasSearched(false)
    }
  }, [searchTerm])

  const handleSearch = async (query: string) => {
    if (!query.trim()) return

    try {
      setLoading(true)
      setHasSearched(true)
      const searchResults = await api.searchKB(query, 10)
      setResults(searchResults)
    } catch (error) {
      console.error("Error searching KB:", error)
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-2">Knowledge Base</h1>
          <p className="text-foreground/60">
            Search for solutions using AI-powered semantic similarity
          </p>
        </div>

        {/* Search */}
        <div className="mb-8 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/40" />
          <Input
            placeholder="Search knowledge base... (e.g., 'password reset', 'VPN connection', 'printer issue')"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 py-6 rounded-xl bg-background/50 border-accent/20"
          />
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-accent" />
            <span className="ml-3 text-foreground/60">Searching...</span>
          </div>
        )}

        {/* No Results */}
        {hasSearched && !loading && results.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-foreground/20 mx-auto mb-4" />
            <p className="text-foreground/60 mb-2">No results found</p>
            <p className="text-sm text-foreground/40">
              Try different keywords or check back later as the knowledge base grows
            </p>
          </div>
        )}

        {/* Search Results */}
        {results.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground mb-6">
              Search Results ({results.length})
            </h2>
            {results.map((result, index) => (
              <div
                key={result.entry.id}
                className="bg-card/50 backdrop-blur-sm border border-accent/20 rounded-lg p-6 hover:border-accent/40 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-accent/10">
                      {result.entry.intent === "password_reset" && <Zap className="w-5 h-5 text-accent" />}
                      {result.entry.intent === "vpn_restart" && <Lightbulb className="w-5 h-5 text-accent" />}
                      {result.entry.intent === "printer_clear" && <Zap className="w-5 h-5 text-accent" />}
                      {!["password_reset", "vpn_restart", "printer_clear"].includes(result.entry.intent) && (
                        <BookOpen className="w-5 h-5 text-accent" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-foreground mb-1">
                        {result.entry.summary}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="text-xs px-2 py-1 rounded-full bg-accent/10 text-accent">
                          {result.entry.intent.replace("_", " ").toUpperCase()}
                        </span>
                        <span className="text-xs text-foreground/60">
                          {(result.similarity_score * 100).toFixed(0)}% match
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-foreground mb-2">Resolution Steps:</h4>
                  <p className="text-foreground/70 whitespace-pre-line">
                    {result.entry.resolution_steps}
                  </p>
                </div>

                <div className="flex items-center justify-between text-sm text-foreground/50">
                  <span>Created: {new Date(result.entry.created_at).toLocaleDateString()}</span>
                  <div className="flex items-center gap-1 text-accent">
                    <span>View details</span>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty State - Before Search */}
        {!hasSearched && !loading && (
          <div className="text-center py-16">
            <BookOpen className="w-20 h-20 text-foreground/20 mx-auto mb-6" />
            <h3 className="text-2xl font-semibold text-foreground mb-2">
              Search Knowledge Base
            </h3>
            <p className="text-foreground/60 max-w-md mx-auto mb-8">
              Enter a search query to find solutions from resolved tickets. The AI uses semantic
              similarity to match your query with relevant knowledge base entries.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
              <div className="p-4 bg-card/50 border border-accent/20 rounded-lg">
                <Zap className="w-8 h-8 text-accent mx-auto mb-2" />
                <p className="text-sm font-semibold text-foreground mb-1">Password Issues</p>
                <p className="text-xs text-foreground/60">Password reset, account lock</p>
              </div>
              <div className="p-4 bg-card/50 border border-accent/20 rounded-lg">
                <Lightbulb className="w-8 h-8 text-accent mx-auto mb-2" />
                <p className="text-sm font-semibold text-foreground mb-1">Network Problems</p>
                <p className="text-xs text-foreground/60">VPN, connection issues</p>
              </div>
              <div className="p-4 bg-card/50 border border-accent/20 rounded-lg">
                <BookOpen className="w-8 h-8 text-accent mx-auto mb-2" />
                <p className="text-sm font-semibold text-foreground mb-1">Hardware</p>
                <p className="text-xs text-foreground/60">Printer, device issues</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

