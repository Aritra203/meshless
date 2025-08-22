"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authService } from "@/lib/auth"
import { CreateSessionForm } from "@/components/sessions/create-session-form"
import { SessionBrowser } from "@/components/sessions/session-browser"
import { ActiveSessions } from "@/components/sessions/active-sessions"
import { ChatInterface } from "@/components/sessions/chat-interface"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function SessionsPage() {
  const router = useRouter()
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      router.push("/auth")
    }
  }, [router])

  const user = authService.getCurrentUserSync()

  if (!user) {
    return null
  }

  const handleSessionCreated = () => {
    setRefreshKey((prev) => prev + 1)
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
            <h1 className="text-2xl font-bold mesh-gradient bg-clip-text text-transparent">
              Internet Sharing Sessions
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="browse" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="browse">Browse Sessions</TabsTrigger>
            <TabsTrigger value="create">Create Session</TabsTrigger>
            <TabsTrigger value="manage">My Sessions</TabsTrigger>
            <TabsTrigger value="chat">Session Chat</TabsTrigger>
          </TabsList>

          <TabsContent value="browse" className="space-y-6">
            <SessionBrowser key={refreshKey} />
          </TabsContent>

          <TabsContent value="create" className="space-y-6">
            <CreateSessionForm onSessionCreated={handleSessionCreated} />
          </TabsContent>

          <TabsContent value="manage" className="space-y-6">
            <ActiveSessions key={refreshKey} />
          </TabsContent>

          <TabsContent value="chat" className="space-y-6">
            <ChatInterface />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
