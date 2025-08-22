"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { providerService, type ProviderSession } from "@/lib/provider"
import { authService } from "@/lib/auth"
import { Play, Pause, Square, Users, Wifi, Clock, Zap } from "lucide-react"

export function ProviderSessions() {
  const [sessions, setSessions] = useState<ProviderSession[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const user = authService.getCurrentUserSync()

  useEffect(() => {
    loadSessions()
  }, [])

  const loadSessions = async () => {
    if (!user) return

    try {
      const providerSessions = await providerService.getProviderSessions(user.id)
      setSessions(providerSessions)
    } catch (error) {
      console.error("Failed to load provider sessions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handlePauseSession = async (sessionId: string) => {
    try {
      await providerService.pauseSession(sessionId)
      loadSessions()
    } catch (error) {
      console.error("Failed to pause session:", error)
    }
  }

  const handleResumeSession = async (sessionId: string) => {
    try {
      await providerService.resumeSession(sessionId)
      loadSessions()
    } catch (error) {
      console.error("Failed to resume session:", error)
    }
  }

  const handleEndSession = async (sessionId: string) => {
    try {
      await providerService.endSession(sessionId)
      loadSessions()
    } catch (error) {
      console.error("Failed to end session:", error)
    }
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

  const getUsagePercentage = (used: string, max: string) => {
    const usedNum = Number.parseFloat(used.replace(/[^\d.]/g, ""))
    const maxNum = Number.parseFloat(max.replace(/[^\d.]/g, ""))
    return (usedNum / maxNum) * 100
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
          Active Provider Sessions
        </CardTitle>
      </CardHeader>
      <CardContent>
        {sessions.length === 0 ? (
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
            <div className="text-center">
              <Wifi className="w-12 h-12 text-blue-500 mx-auto mb-3" />
              <h3 className="font-semibold text-blue-700 dark:text-blue-300 mb-2">No Active Sessions</h3>
              <p className="text-sm text-blue-600/80 dark:text-blue-400/80">
                Connected to live backend - no dummy data! Start sharing bandwidth to see real sessions here.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {sessions.map((session) => (
              <div key={session.id} className="p-4 rounded-lg border border-border bg-card/50">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{session.title}</h3>
                      <Badge variant="outline" className={getStatusColor(session.status)}>
                        {session.status}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">Running for {session.duration}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {session.status === "active" ? (
                      <>
                        <Button variant="outline" size="sm" onClick={() => handlePauseSession(session.id)}>
                          <Pause className="w-4 h-4 mr-1" />
                          Pause
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleEndSession(session.id)}>
                          <Square className="w-4 h-4 mr-1" />
                          End
                        </Button>
                      </>
                    ) : session.status === "paused" ? (
                      <>
                        <Button variant="outline" size="sm" onClick={() => handleResumeSession(session.id)}>
                          <Play className="w-4 h-4 mr-1" />
                          Resume
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleEndSession(session.id)}>
                          <Square className="w-4 h-4 mr-1" />
                          End
                        </Button>
                      </>
                    ) : null}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="text-center p-3 rounded-lg bg-background/50">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Users className="w-4 h-4 text-primary" />
                    </div>
                    <div className="text-lg font-semibold">
                      {session.connectedUsers}/{session.maxUsers}
                    </div>
                    <div className="text-xs text-muted-foreground">Connected Users</div>
                    <Progress value={(session.connectedUsers / session.maxUsers) * 100} className="mt-2 h-2" />
                  </div>

                  <div className="text-center p-3 rounded-lg bg-background/50">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Wifi className="w-4 h-4 text-primary" />
                    </div>
                    <div className="text-lg font-semibold">{session.bandwidthUsed}</div>
                    <div className="text-xs text-muted-foreground">of {session.maxBandwidth}</div>
                    <Progress
                      value={getUsagePercentage(session.bandwidthUsed, session.maxBandwidth)}
                      className="mt-2 h-2"
                    />
                  </div>

                  <div className="text-center p-3 rounded-lg bg-background/50">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Zap className="w-4 h-4 text-yellow-500" />
                    </div>
                    <div className="text-lg font-semibold text-yellow-500">{session.tokensEarned}</div>
                    <div className="text-xs text-muted-foreground">Tokens Earned</div>
                  </div>

                  <div className="text-center p-3 rounded-lg bg-background/50">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Clock className="w-4 h-4 text-primary" />
                    </div>
                    <div className="text-lg font-semibold">{session.duration}</div>
                    <div className="text-xs text-muted-foreground">Duration</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Started: {new Date(session.startTime).toLocaleString()}</span>
                  <span>
                    Earning rate: ~{Math.round(session.tokensEarned / (Number.parseFloat(session.duration) || 1))}{" "}
                    tokens/hour
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
