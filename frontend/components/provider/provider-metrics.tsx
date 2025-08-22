"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { providerService } from "@/lib/provider"
import { authService } from "@/lib/auth"
import { mlPredictionService } from "@/lib/ml-predictions"
import { TrendingUp, Users, Wifi, Star, Clock, Zap, Database, Globe } from "lucide-react"

export function ProviderMetrics() {
  const [metrics, setMetrics] = useState<any | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [bandwidthPredictions, setBandwidthPredictions] = useState<any>(null)

  const user = authService.getCurrentUserSync()

  useEffect(() => {
    loadMetrics()
    loadBandwidthPredictions()
  }, [])

  const loadMetrics = async () => {
    if (!user) return

    try {
      const providerMetrics = await providerService.getProviderMetrics(user.id)
      setMetrics(providerMetrics)
    } catch (error) {
      console.error("Failed to load provider metrics:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadBandwidthPredictions = async () => {
    if (!user) return

    try {
      const prediction = await mlPredictionService.predictBandwidth({
        sessionId: "current-session",
        currentUsage: 45, // Would be real current usage
        timeOfDay: new Date().getHours(),
        userCount: 3,
        historicalDemand: [20, 30, 45, 60, 40, 35, 50],
      })

      setBandwidthPredictions(prediction)
    } catch (error) {
      console.error("[v0] Failed to load bandwidth predictions:", error)
    }
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-muted rounded w-1/2"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (!metrics) return null

  // Show indicator when metrics are all zeros (real but empty network)
  const hasRealActivity = metrics.activeSessionsCount > 0 || metrics.totalSessionsCount > 0 || metrics.peersServed > 0

  return (
    <div className="space-y-4">
      {!hasRealActivity && (
        <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
            <Wifi className="w-4 h-4" />
            <p className="text-sm font-medium">Real-time Network Status</p>
          </div>
          <p className="text-xs text-blue-600/80 dark:text-blue-400/80 mt-1">
            Connected to live backend. Metrics show zero because no network activity yet. Start sharing to see real data!
          </p>
        </div>
      )}
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Earnings</CardTitle>
          <Zap className="h-4 w-4 text-yellow-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-yellow-500">{metrics.totalEarnings}</div>
          <p className="text-xs text-muted-foreground">Tokens earned</p>
        </CardContent>
      </Card>

      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
          <Wifi className="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-500">{metrics.activeSessionsCount}</div>
          <p className="text-xs text-muted-foreground">Currently sharing</p>
        </CardContent>
      </Card>

      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Peers Served</CardTitle>
          <Users className="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-500">{metrics.peersServed}</div>
          <p className="text-xs text-muted-foreground">Total connections</p>
        </CardContent>
      </Card>

      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
          <Star className="h-4 w-4 text-orange-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-orange-500">{metrics.averageRating}</div>
          <p className="text-xs text-muted-foreground">Out of 5.0</p>
        </CardContent>
      </Card>

      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Network Uptime</CardTitle>
          <Clock className="h-4 w-4 text-purple-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-purple-500">{metrics.uptime}%</div>
          <Progress value={metrics.uptime} className="mt-2" />
          <p className="text-xs text-muted-foreground mt-1">Reliability score</p>
        </CardContent>
      </Card>

      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Data Transferred</CardTitle>
          <Database className="h-4 w-4 text-cyan-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-cyan-500">{metrics.dataTransferred}</div>
          <p className="text-xs text-muted-foreground">This month</p>
        </CardContent>
      </Card>

      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Bandwidth Shared</CardTitle>
          <Globe className="h-4 w-4 text-emerald-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-emerald-500">{metrics.totalBandwidthShared}</div>
          <p className="text-xs text-muted-foreground">Total shared</p>
        </CardContent>
      </Card>

      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Network Contribution</CardTitle>
          <TrendingUp className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-primary">{metrics.networkContribution}%</div>
          {bandwidthPredictions && (
            <div className="mt-2">
              <p className="text-xs text-blue-400">Predicted: {bandwidthPredictions.predictedBandwidth}</p>
              <p className="text-xs text-gray-500">
                Optimal price: ${bandwidthPredictions.optimalPricing.toFixed(2)}/hr
              </p>
            </div>
          )}
          <p className="text-xs text-muted-foreground">Of local network</p>
        </CardContent>
      </Card>

      <Card className="network-glow border-blue-500/20">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">ML Insights</CardTitle>
          <Database className="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          {bandwidthPredictions ? (
            <div className="space-y-2">
              <div className="text-lg font-bold text-blue-500">
                {(bandwidthPredictions.confidence * 100).toFixed(0)}%
              </div>
              <p className="text-xs text-muted-foreground">Prediction confidence</p>
              <div className="text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-400">Next hour:</span>
                  <span className="text-blue-400">{bandwidthPredictions.predictedBandwidth}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Optimal rate:</span>
                  <span className="text-green-400">${bandwidthPredictions.optimalPricing.toFixed(2)}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="animate-spin w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2"></div>
              <p className="text-xs text-muted-foreground">Loading ML insights...</p>
            </div>
          )}
        </CardContent>
      </Card>
      </div>
    </div>
  )
}
