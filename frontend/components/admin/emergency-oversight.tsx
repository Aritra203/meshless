"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, MapPin, Clock, User, CheckCircle, XCircle } from "lucide-react"
import { adminAPI, type EmergencyAlert } from "@/lib/admin"

export function EmergencyOversight() {
  const [alerts, setAlerts] = useState<EmergencyAlert[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadEmergencyAlerts()
    const interval = setInterval(loadEmergencyAlerts, 10000) // Update every 10 seconds
    return () => clearInterval(interval)
  }, [])

  const loadEmergencyAlerts = async () => {
    try {
      const alertData = await adminAPI.getEmergencyAlerts()
      setAlerts(alertData)
    } catch (error) {
      console.error("Failed to load emergency alerts:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAcknowledge = (alertId: string) => {
    setAlerts(alerts.map((alert) => (alert.id === alertId ? { ...alert, status: "acknowledged" } : alert)))
  }

  const handleResolve = (alertId: string) => {
    setAlerts(alerts.map((alert) => (alert.id === alertId ? { ...alert, status: "resolved" } : alert)))
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-500/20 text-red-400 border-red-500/20"
      case "high":
        return "bg-orange-500/20 text-orange-400 border-orange-500/20"
      case "medium":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/20"
      case "low":
        return "bg-blue-500/20 text-blue-400 border-blue-500/20"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/20"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-red-500/20 text-red-400"
      case "acknowledged":
        return "bg-yellow-500/20 text-yellow-400"
      case "resolved":
        return "bg-emerald-500/20 text-emerald-400"
      default:
        return "bg-gray-500/20 text-gray-400"
    }
  }

  if (loading) {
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

  const pendingAlerts = alerts.filter((alert) => alert.status === "pending")
  const acknowledgedAlerts = alerts.filter((alert) => alert.status === "acknowledged")
  const resolvedAlerts = alerts.filter((alert) => alert.status === "resolved")

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-red-500/20 bg-red-500/5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Pending Alerts</p>
                <p className="text-2xl font-bold text-red-400">{pendingAlerts.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-yellow-500/20 bg-yellow-500/5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Acknowledged</p>
                <p className="text-2xl font-bold text-yellow-400">{acknowledgedAlerts.length}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/20 bg-emerald-500/5">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Resolved</p>
                <p className="text-2xl font-bold text-emerald-400">{resolvedAlerts.length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-emerald-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        {alerts.map((alert) => (
          <Card key={alert.id} className={`border-l-4 ${getPriorityColor(alert.priority)}`}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <AlertTriangle
                    className={`h-5 w-5 ${
                      alert.priority === "critical"
                        ? "text-red-400"
                        : alert.priority === "high"
                          ? "text-orange-400"
                          : alert.priority === "medium"
                            ? "text-yellow-400"
                            : "text-blue-400"
                    }`}
                  />
                  <div>
                    <CardTitle className="text-lg">{alert.priority.toUpperCase()} ALERT</CardTitle>
                    <div className="flex items-center gap-4 text-sm text-gray-400 mt-1">
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        {alert.userName}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {new Date(alert.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
                <Badge className={getStatusColor(alert.status)}>{alert.status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-300">{alert.message}</p>

              <div className="flex items-center gap-2 text-sm text-gray-400">
                <MapPin className="h-4 w-4" />
                <span>
                  Location: {alert.location.lat.toFixed(4)}, {alert.location.lng.toFixed(4)}
                </span>
              </div>

              {alert.status === "pending" && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleAcknowledge(alert.id)}
                    className="border-yellow-500/20 text-yellow-400 hover:bg-yellow-500/10"
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Acknowledge
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleResolve(alert.id)}
                    className="border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10"
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Resolve
                  </Button>
                </div>
              )}

              {alert.status === "acknowledged" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleResolve(alert.id)}
                  className="border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10"
                >
                  <XCircle className="h-4 w-4 mr-1" />
                  Mark Resolved
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {alerts.length === 0 && (
        <Card className="border-emerald-500/20">
          <CardContent className="p-12 text-center">
            <CheckCircle className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-emerald-400 mb-2">All Clear</h3>
            <p className="text-gray-400">No emergency alerts at this time.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
