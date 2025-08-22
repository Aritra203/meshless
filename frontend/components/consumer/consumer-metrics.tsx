"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { consumerService } from "@/lib/consumer"
import { authService } from "@/lib/auth"
import { Download, Zap, Wifi, Clock, Star, TrendingUp, Database, Shield, WifiOff } from "lucide-react"

export function ConsumerStats() {
  const [metrics, setMetrics] = useState<any | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const user = authService.getCurrentUserSync()

  useEffect(() => {
    loadMetrics()
  }, [])

  const loadMetrics = async () => {
    if (!user) return

    try {
      const consumerMetrics = await consumerService.getConsumerMetrics(user.id)
      setMetrics(consumerMetrics)
    } catch (error) {
      console.error("Failed to load consumer metrics:", error)
    } finally {
      setIsLoading(false)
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

  const isConnected = metrics.averageSpeed !== "Not Connected" && metrics.sessionsJoined > 0

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Connection Status Card */}
      <Card className={`network-glow ${isConnected ? 'border-green-500/50 bg-green-500/5' : 'border-gray-500/50 bg-gray-500/5'}`}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Connection Status</CardTitle>
          {isConnected ? (
            <Wifi className="h-4 w-4 text-green-500" />
          ) : (
            <WifiOff className="h-4 w-4 text-gray-400" />
          )}
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${isConnected ? 'text-green-500' : 'text-gray-400'}`}>
            {isConnected ? "Connected" : "Offline"}
          </div>
          <p className="text-xs text-muted-foreground">
            {isConnected ? "Active mesh connection" : "Not connected to any node"}
          </p>
        </CardContent>
      </Card>
      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Tokens Spent</CardTitle>
          <Zap className="h-4 w-4 text-yellow-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-yellow-500">{metrics.totalTokensSpent}</div>
          <p className="text-xs text-muted-foreground">Total spent</p>
        </CardContent>
      </Card>

      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Data Used</CardTitle>
          <Download className="h-4 w-4 text-blue-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-blue-500">{metrics.totalDataUsed}</div>
          <p className="text-xs text-muted-foreground">Total downloaded</p>
        </CardContent>
      </Card>

      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Sessions Joined</CardTitle>
          <Wifi className="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-500">{metrics.sessionsJoined}</div>
          <p className="text-xs text-muted-foreground">Total connections</p>
        </CardContent>
      </Card>

      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Average Speed</CardTitle>
          <TrendingUp className={`h-4 w-4 ${metrics.averageSpeed === "Not Connected" ? "text-gray-400" : "text-purple-500"}`} />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${metrics.averageSpeed === "Not Connected" ? "text-gray-400" : "text-purple-500"}`}>
            {metrics.averageSpeed}
          </div>
          <p className="text-xs text-muted-foreground">
            {metrics.averageSpeed === "Not Connected" ? "No active connection" : "Connection speed"}
          </p>
        </CardContent>
      </Card>

      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Session Duration</CardTitle>
          <Clock className="h-4 w-4 text-orange-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-orange-500">{metrics.averageSessionDuration}</div>
          <p className="text-xs text-muted-foreground">Average time</p>
        </CardContent>
      </Card>

      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Reliability Score</CardTitle>
          <Shield className={`h-4 w-4 ${metrics.reliabilityScore === 0 ? "text-gray-400" : "text-emerald-500"}`} />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${metrics.reliabilityScore === 0 ? "text-gray-400" : "text-emerald-500"}`}>
            {metrics.reliabilityScore === 0 ? "N/A" : `${metrics.reliabilityScore}%`}
          </div>
          <Progress value={metrics.reliabilityScore} className="mt-2" />
          <p className="text-xs text-muted-foreground mt-1">
            {metrics.reliabilityScore === 0 ? "No session history" : "Connection quality"}
          </p>
        </CardContent>
      </Card>

      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">This Month</CardTitle>
          <Database className="h-4 w-4 text-cyan-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-cyan-500">{metrics.dataUsageThisMonth}</div>
          <p className="text-xs text-muted-foreground">Data used</p>
        </CardContent>
      </Card>

      <Card className="network-glow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Favorite Providers</CardTitle>
          <Star className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-primary">{metrics.favoriteProviders}</div>
          <p className="text-xs text-muted-foreground">Trusted sources</p>
        </CardContent>
      </Card>
    </div>
  )
}
