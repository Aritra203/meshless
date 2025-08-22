"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { sessionService, type SharingSession } from "@/lib/sessions"
import { authService } from "@/lib/auth"
import { Wifi, Users, Clock, MapPin, Signal, Zap, Search } from "lucide-react"

export function SessionBrowser() {
  const [sessions, setSessions] = useState<SharingSession[]>([])
  const [filteredSessions, setFilteredSessions] = useState<SharingSession[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  const user = authService.getCurrentUserSync()

  useEffect(() => {
    loadSessions()
  }, [])

  useEffect(() => {
    // Filter sessions based on search term
    const filtered = sessions.filter(
      (session) =>
        session.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.providerName.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    setFilteredSessions(filtered)
  }, [sessions, searchTerm])

  const loadSessions = async () => {
    try {
      const activeSessions = await sessionService.getActiveSessions()
      setSessions(activeSessions)
      setFilteredSessions(activeSessions)
    } catch (error) {
      console.error("Failed to load sessions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleJoinSession = async (sessionId: string) => {
    if (!user) return

    try {
      const result = await sessionService.joinSession(sessionId, user.id, user.name)
      if (result.success) {
        loadSessions() // Refresh sessions
      } else {
        alert(result.error)
      }
    } catch (error) {
      console.error("Failed to join session:", error)
    }
  }

  const getTimeRemaining = (endTime: string) => {
    const now = new Date()
    const end = new Date(endTime)
    const diff = end.getTime() - now.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    return `${hours}h ${minutes}m`
  }

  const getSignalColor = (strength: number) => {
    if (strength >= 80) return "text-green-500"
    if (strength >= 60) return "text-yellow-500"
    return "text-red-500"
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-muted-foreground">Loading available sessions...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="w-5 h-5 text-primary" />
          Available Sessions
        </CardTitle>
        <div className="flex items-center gap-2">
          <Input
            placeholder="Search sessions by title, location, or provider..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
        </div>
      </CardHeader>
      <CardContent>
        {filteredSessions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {searchTerm ? "No sessions match your search." : "No active sessions available."}
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredSessions.map((session) => (
              <div
                key={session.id}
                className="p-4 rounded-lg border border-border bg-card/50 hover:bg-card transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-lg">{session.title}</h3>
                      <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">
                        Active
                      </Badge>
                    </div>

                    <p className="text-muted-foreground text-sm">{session.description}</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Wifi className="w-4 h-4 text-primary" />
                        <span>{session.availableBandwidth}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-primary" />
                        <span>
                          {session.currentUsers}/{session.maxUsers} users
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-primary" />
                        <span>{getTimeRemaining(session.endTime)} left</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-primary" />
                        <span>{session.location}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>Provider: {session.providerName}</span>
                        <div className="flex items-center gap-1">
                          <Signal className={`w-4 h-4 ${getSignalColor(session.signalStrength)}`} />
                          <span>{session.signalStrength}%</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 text-yellow-500">
                          <Zap className="w-4 h-4" />
                          <span className="font-medium">{session.pricePerHour} tokens/hour</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button
                      onClick={() => handleJoinSession(session.id)}
                      disabled={
                        session.currentUsers >= session.maxUsers || session.connectedUsers.includes(user?.id || "")
                      }
                      className="mesh-gradient hover:opacity-90 transition-opacity"
                    >
                      {session.connectedUsers.includes(user?.id || "")
                        ? "Connected"
                        : session.currentUsers >= session.maxUsers
                          ? "Full"
                          : "Join Session"}
                    </Button>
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
