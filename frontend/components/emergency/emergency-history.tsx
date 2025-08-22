"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { emergencyService, type EmergencyMessage } from "@/lib/emergency"
import { authService } from "@/lib/auth"
import { Clock, MapPin, Wifi, Battery, AlertTriangle } from "lucide-react"

export function EmergencyHistory() {
  const [messages, setMessages] = useState<EmergencyMessage[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const user = authService.getCurrentUserSync()

  useEffect(() => {
    loadEmergencyMessages()
  }, [])

  const loadEmergencyMessages = async () => {
    if (!user) return

    try {
      const userMessages = await emergencyService.getEmergencyMessages(user.id)
      setMessages(userMessages)
    } catch (error) {
      console.error("Failed to load emergency messages:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "delivered":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "sent":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      case "sending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "failed":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      case "high":
        return "bg-orange-500/10 text-orange-500 border-orange-500/20"
      case "medium":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "sos":
        return "🆘"
      case "medical":
        return "🏥"
      case "fire":
        return "🔥"
      case "police":
        return "🚔"
      default:
        return "⚠️"
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-muted-foreground">Loading emergency history...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-primary" />
          Emergency Message History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {messages.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">No emergency messages sent yet. Stay safe!</div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div key={message.id} className="p-4 rounded-lg border border-border bg-card/50">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{getTypeIcon(message.type)}</span>
                    <div>
                      <h3 className="font-semibold capitalize">{message.type} Emergency</h3>
                      <p className="text-sm text-muted-foreground">{new Date(message.timestamp).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={getPriorityColor(message.priority)}>
                      {message.priority}
                    </Badge>
                    <Badge variant="outline" className={getStatusColor(message.status)}>
                      {message.status}
                    </Badge>
                  </div>
                </div>

                <p className="text-sm mb-3 p-3 rounded-lg bg-background/50">{message.message}</p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-muted-foreground">
                  {message.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      <span>Location shared</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <Wifi className="w-3 h-3" />
                    <span>{message.hops} mesh hops</span>
                  </div>
                  {message.batteryLevel && (
                    <div className="flex items-center gap-1">
                      <Battery className="w-3 h-3" />
                      <span>{message.batteryLevel}% battery</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{message.recipients.length} recipients</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
