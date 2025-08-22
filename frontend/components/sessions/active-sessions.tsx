"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { sessionService, type SharingSession } from "@/lib/sessions"
import { authService } from "@/lib/auth"
import { Wifi, Users, Clock, Zap, Square } from "lucide-react"

export function ActiveSessions() {
  const [sessions, setSessions] = useState<SharingSession[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const user = authService.getCurrentUserSync()

  useEffect(() => {
    loadUserSessions()

    // Refresh sessions every 30 seconds
    const interval = setInterval(loadUserSessions, 30000)
    return () => clearInterval(interval)
  }, [])

  const loadUserSessions = async () => {
    if (!user) return

    try {
      const userSessions = await sessionService.getUserSessions(user.id)
      setSessions(userSessions)
    } catch (error) {
      console.error("Failed to load user sessions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleEndSession = async (sessionId: string) => {
    try {
      await sessionService.endSession(sessionId)
      loadUserSessions()
    } catch (error) {
      console.error("Failed to end session:", error)
    }
  }

  const getTimeRemaining = (endTime: string) => {
    const now = new Date()
    const end = new Date(endTime)
    const diff = end.getTime() - now.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    return { hours, minutes, total: diff }
  }

  const getUsagePercentage = (current: number, max: number) => {
    return (current / max) * 100
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "paused":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "ended":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-muted-foreground">Loading your sessions...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wifi className="w-5 h-5 text-primary" />
          Your Active Sessions
        </CardTitle>
      </CardHeader>
      <CardContent>
        {sessions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            You don't have any active sessions. Create one to start sharing your internet!
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => {
              const timeRemaining = getTimeRemaining(session.endTime)
              const usagePercentage = getUsagePercentage(session.currentUsers, session.maxUsers)

              return (
                <div key={session.id} className="p-4 rounded-lg border border-border bg-card/50">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold">{session.title}</h3>
                        <Badge variant="outline" className={getStatusColor(session.status)}>
                          {session.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{session.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEndSession(session.id)}
                        disabled={session.status === "ended"}
                      >
                        <Square className="w-4 h-4 mr-1" />
                        End Session
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center p-3 rounded-lg bg-background/50">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Users className="w-4 h-4 text-primary" />
                      </div>
                      <div className="text-lg font-semibold">
                        {session.currentUsers}/{session.maxUsers}
                      </div>
                      <div className="text-xs text-muted-foreground">Connected Users</div>
                      <Progress value={usagePercentage} className="mt-2 h-2" />
                    </div>

                    <div className="text-center p-3 rounded-lg bg-background/50">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Clock className="w-4 h-4 text-primary" />
                      </div>
                      <div className="text-lg font-semibold">
                        {timeRemaining.total > 0 ? `${timeRemaining.hours}h ${timeRemaining.minutes}m` : "Expired"}
                      </div>
                      <div className="text-xs text-muted-foreground">Time Remaining</div>
                    </div>

                    <div className="text-center p-3 rounded-lg bg-background/50">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Wifi className="w-4 h-4 text-primary" />
                      </div>
                      <div className="text-lg font-semibold">{session.availableBandwidth}</div>
                      <div className="text-xs text-muted-foreground">Available Bandwidth</div>
                    </div>

                    <div className="text-center p-3 rounded-lg bg-background/50">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <Zap className="w-4 h-4 text-yellow-500" />
                      </div>
                      <div className="text-lg font-semibold text-yellow-500">{session.tokensEarned}</div>
                      <div className="text-xs text-muted-foreground">Tokens Earned</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Created: {new Date(session.createdAt).toLocaleString()}</span>
                    <span>Rate: {session.pricePerHour} tokens/hour</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
