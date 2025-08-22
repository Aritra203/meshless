"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { authService } from "@/lib/auth"
import { ConsumerStats } from "@/components/consumer/consumer-metrics"
import { UsageHistory } from "@/components/consumer/usage-history"
import { SpendingAnalytics } from "@/components/consumer/spending-analytics"
import { FavoriteProviders } from "@/components/consumer/favorite-providers"
import { SessionBrowser } from "@/components/sessions/session-browser"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, TrendingDown } from "lucide-react"
import Link from "next/link"

export default function ConsumerPage() {
  const router = useRouter()

  useEffect(() => {
    const user = authService.getCurrentUserSync()
    if (!user) {
      router.push("/auth")
      return
    }

    // Check if user is a consumer
    if (user.role !== "consumer" && user.role !== "admin") {
      router.push("/dashboard")
      return
    }
  }, [router])

  const user = authService.getCurrentUserSync()

  if (!user || (user.role !== "consumer" && user.role !== "admin")) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
            <h1 className="text-2xl font-bold mesh-gradient bg-clip-text text-transparent flex items-center gap-2">
              <TrendingDown className="w-6 h-6" />
              Consumer Dashboard
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Consumer Metrics Overview */}
          <section>
            <h2 className="text-xl font-semibold mb-4">Usage Overview</h2>
            <ConsumerStats />
          </section>

          {/* Spending Analytics */}
          <section>
            <h2 className="text-xl font-semibold mb-4">Spending & Analytics</h2>
            <SpendingAnalytics />
          </section>

          {/* Consumer Tabs */}
          <Tabs defaultValue="history" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="history">Usage History</TabsTrigger>
              <TabsTrigger value="favorites">Favorite Providers</TabsTrigger>
              <TabsTrigger value="discover">Discover Sessions</TabsTrigger>
            </TabsList>

            <TabsContent value="history" className="space-y-6">
              <UsageHistory />
            </TabsContent>

            <TabsContent value="favorites" className="space-y-6">
              <FavoriteProviders />
            </TabsContent>

            <TabsContent value="discover" className="space-y-6">
              <SessionBrowser />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
