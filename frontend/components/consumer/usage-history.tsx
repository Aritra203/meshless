"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { consumerService, type ConsumerSession } from "@/lib/consumer"
import { authService } from "@/lib/auth"
import { Clock, Download, Zap, Wifi } from "lucide-react"

export function UsageHistory() {
  const [sessions, setSessions] = useState<ConsumerSession[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const user = authService.getCurrentUserSync()

  useEffect(() => {
    loadSessions()
  }, [])

  const loadSessions = async () => {
    if (!user) return

    try {
      const consumerSessions = await consumerService.getConsumerSessions(user.id)
      setSessions(consumerSessions)
    } catch (error) {
      console.error("Failed to load consumer sessions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case "excellent":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "good":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      case "fair":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "poor":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "completed":
        return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      case "disconnected":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  const getSessionDuration = (joinedAt: string, leftAt?: string) => {
    const start = new Date(joinedAt)
    const end = leftAt ? new Date(leftAt) : new Date()
    const diff = end.getTime() - start.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    return `${hours}h ${minutes}m`
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-muted-foreground">Loading usage history...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          Recent Usage History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {sessions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No session history yet. Join a session to start tracking your usage!
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <div key={session.id} className="p-4 rounded-lg border border-border bg-card/50">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold">{session.sessionTitle}</h3>
                      <Badge variant="outline" className={getStatusColor(session.status)}>
                        {session.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Provider: {session.providerName}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(session.joinedAt).toLocaleString()}
                      {session.leftAt && ` - ${new Date(session.leftAt).toLocaleString()}`}
                    </p>
                  </div>
                  <Badge variant="outline" className={getQualityColor(session.quality)}>
                    {session.quality}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Download className="w-4 h-4 text-blue-500" />
                    <span>{session.dataUsed}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-yellow-500" />
                    <span>{session.tokensSpent} tokens</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Wifi className="w-4 h-4 text-green-500" />
                    <span>{session.averageSpeed}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-purple-500" />
                    <span>{getSessionDuration(session.joinedAt, session.leftAt)}</span>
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
