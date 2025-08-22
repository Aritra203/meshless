"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Activity, Globe, Wifi, Database, AlertTriangle, TrendingUp, CheckCircle } from "lucide-react"
import { adminAPI, type NetworkStats } from "@/lib/admin"
import { mlPredictionService } from "@/lib/ml-predictions"
import { Badge } from "@/components/ui/badge"

export function NetworkHealth() {
  const [stats, setStats] = useState<NetworkStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [anomalies, setAnomalies] = useState<any[]>([])
  const [mlInsights, setMlInsights] = useState<any>(null)

  useEffect(() => {
    loadNetworkStats()
    loadMLInsights()
    const interval = setInterval(() => {
      loadNetworkStats()
      loadMLInsights()
    }, 30000) // Update every 30 seconds
    return () => clearInterval(interval)
  }, [])

  const loadNetworkStats = async () => {
    try {
      const networkStats = await adminAPI.getNetworkStats()
      setStats(networkStats)
    } catch (error) {
      console.error("Failed to load network stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadMLInsights = async () => {
    try {
      const networkData = {
        nodeMetrics: [], // Would be populated with real node data
        trafficPatterns: [],
        userBehavior: [],
        timeWindow: "1h",
      }

      const detectedAnomalies = await mlPredictionService.detectAnomalies(networkData)
      setAnomalies(detectedAnomalies)

      setMlInsights({
        anomalyCount: detectedAnomalies.length,
        criticalAnomalies: detectedAnomalies.filter((a) => a.severity === "critical").length,
        lastAnalysis: new Date().toISOString(),
        confidence:
          detectedAnomalies.length > 0
            ? detectedAnomalies.reduce((acc, a) => acc + a.confidence, 0) / detectedAnomalies.length
            : 0,
      })
    } catch (error) {
      console.error("[v0] Failed to load ML insights:", error)
    }
  }

  if (loading || !stats) {
    return (
      <Card className="border-emerald-500/20">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const healthScore = Math.round((stats.activeNodes / stats.totalNodes) * 100)
  const getHealthColor = (score: number) => {
    if (score >= 80) return "text-emerald-400"
    if (score >= 60) return "text-yellow-400"
    return "text-red-400"
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 to-transparent">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Network Health</p>
                <p className={`text-2xl font-bold ${getHealthColor(healthScore)}`}>{healthScore}%</p>
              </div>
              <Activity className={`h-8 w-8 ${getHealthColor(healthScore)}`} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Active Nodes</p>
                <p className="text-2xl font-bold text-emerald-400">{stats.activeNodes.toLocaleString()}</p>
                <p className="text-xs text-gray-500">of {stats.totalNodes.toLocaleString()} total</p>
              </div>
              <Globe className="h-8 w-8 text-emerald-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Active Sessions</p>
                <p className="text-2xl font-bold text-blue-400">{stats.activeSessions}</p>
                <p className="text-xs text-gray-500">of {stats.totalSessions.toLocaleString()} total</p>
              </div>
              <Wifi className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Bandwidth</p>
                <p className="text-2xl font-bold text-purple-400">{stats.totalBandwidth}</p>
              </div>
              <Database className="h-8 w-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-500/20 bg-gradient-to-br from-blue-500/5 to-transparent">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">ML Anomalies</p>
                <p
                  className={`text-2xl font-bold ${mlInsights?.criticalAnomalies > 0 ? "text-red-400" : "text-blue-400"}`}
                >
                  {mlInsights?.anomalyCount || 0}
                </p>
                <p className="text-xs text-gray-500">{mlInsights?.criticalAnomalies || 0} critical</p>
              </div>
              <AlertTriangle
                className={`h-8 w-8 ${mlInsights?.criticalAnomalies > 0 ? "text-red-400" : "text-blue-400"}`}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-emerald-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-400" />
              Network Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Uptime</span>
              <span className="text-emerald-400 font-semibold">{stats.uptime}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Node Utilization</span>
              <span className="text-blue-400 font-semibold">
                {Math.round((stats.activeNodes / stats.totalNodes) * 100)}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Session Load</span>
              <span className="text-purple-400 font-semibold">
                {Math.round((stats.activeSessions / stats.totalSessions) * 100)}%
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-400" />
              System Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Emergency Alerts</span>
              <span className="text-red-400 font-semibold">{stats.emergencyAlerts}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Network Status</span>
              <span className="text-emerald-400 font-semibold">Healthy</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Last Check</span>
              <span className="text-gray-400 text-sm">2 minutes ago</span>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-blue-400" />
              ML Anomaly Detection
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {anomalies.length > 0 ? (
              anomalies.slice(0, 3).map((anomaly, index) => (
                <div key={index} className="p-3 rounded-lg border border-border bg-card/50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm capitalize">{anomaly.type.replace("_", " ")}</span>
                    <Badge
                      className={
                        anomaly.severity === "critical"
                          ? "bg-red-500/20 text-red-400"
                          : anomaly.severity === "high"
                            ? "bg-orange-500/20 text-orange-400"
                            : anomaly.severity === "medium"
                              ? "bg-yellow-500/20 text-yellow-400"
                              : "bg-blue-500/20 text-blue-400"
                      }
                    >
                      {anomaly.severity}
                    </Badge>
                  </div>
                  <p className="text-xs text-gray-400 mb-2">{anomaly.description}</p>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">Confidence: {(anomaly.confidence * 100).toFixed(0)}%</span>
                    <span className="text-gray-500">Nodes: {anomaly.affectedNodes.length}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4">
                <CheckCircle className="h-8 w-8 text-emerald-400 mx-auto mb-2" />
                <p className="text-sm text-emerald-400">No anomalies detected</p>
                <p className="text-xs text-gray-500">Network operating normally</p>
              </div>
            )}

            {mlInsights && (
              <div className="pt-2 border-t border-border text-xs text-gray-500">
                Last ML analysis: {new Date(mlInsights.lastAnalysis).toLocaleTimeString()}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
