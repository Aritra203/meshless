"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { authService } from "@/lib/auth"
import { ProviderMetrics } from "@/components/provider/provider-metrics"
import { ProviderSessions } from "@/components/provider/provider-sessions"
import { EarningsChart } from "@/components/provider/earnings-chart"
import { ProviderSettings } from "@/components/provider/provider-settings"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, TrendingUp } from "lucide-react"
import Link from "next/link"

export default function ProviderPage() {
  const router = useRouter()

  useEffect(() => {
    const user = authService.getCurrentUserSync()
    if (!user) {
      router.push("/auth")
      return
    }

    // Check if user is a provider
    if (user.role !== "provider" && user.role !== "admin") {
      router.push("/dashboard")
      return
    }
  }, [router])

  const user = authService.getCurrentUserSync()

  if (!user || (user.role !== "provider" && user.role !== "admin")) {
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
              <TrendingUp className="w-6 h-6" />
              Provider Dashboard
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Provider Metrics Overview */}
          <section>
            <h2 className="text-xl font-semibold mb-4">Provider Overview</h2>
            <ProviderMetrics />
          </section>

          {/* Earnings Charts */}
          <section>
            <h2 className="text-xl font-semibold mb-4">Earnings & Analytics</h2>
            <EarningsChart />
          </section>

          {/* Provider Tabs */}
          <Tabs defaultValue="sessions" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="sessions">Active Sessions</TabsTrigger>
              <TabsTrigger value="settings">Provider Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="sessions" className="space-y-6">
              <ProviderSessions />
            </TabsContent>

            <TabsContent value="settings" className="space-y-6">
              <ProviderSettings />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
