"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authService } from "@/lib/auth"
import { SOSButton } from "@/components/emergency/sos-button"
import { EmergencyComposer } from "@/components/emergency/emergency-composer"
import { EmergencyHistory } from "@/components/emergency/emergency-history"
import { EmergencyContacts } from "@/components/emergency/emergency-contacts"
import { SessionChat } from "@/components/sessions/session-chat"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, AlertTriangle } from "lucide-react"
import Link from "next/link"

export default function EmergencyPage() {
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

  const handleEmergencyAction = () => {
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
            <h1 className="text-2xl font-bold text-red-500 flex items-center gap-2">
              <AlertTriangle className="w-6 h-6" />
              Emergency System
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Emergency SOS Button */}
          <section>
            <SOSButton onEmergencySent={handleEmergencyAction} />
          </section>

          {/* Emergency Tabs */}
          <Tabs defaultValue="compose" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="compose">Send Message</TabsTrigger>
              <TabsTrigger value="history">Message History</TabsTrigger>
              <TabsTrigger value="contacts">Emergency Contacts</TabsTrigger>
              <TabsTrigger value="chat">Emergency Chat</TabsTrigger>
            </TabsList>

            <TabsContent value="compose" className="space-y-6">
              <EmergencyComposer onMessageSent={handleEmergencyAction} />
            </TabsContent>

            <TabsContent value="history" className="space-y-6">
              <EmergencyHistory key={refreshKey} />
            </TabsContent>

            <TabsContent value="contacts" className="space-y-6">
              <EmergencyContacts />
            </TabsContent>

            <TabsContent value="chat" className="space-y-6">
              <div className="max-w-4xl mx-auto">
                <div className="bg-card border border-red-200 rounded-lg p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                    <h2 className="text-xl font-semibold text-red-700">Emergency Communication</h2>
                  </div>
                  <p className="text-muted-foreground mb-6">
                    Global emergency chat for real-time coordination during critical situations.
                  </p>
                  <SessionChat 
                    roomId="emergency-global"
                    sessionTitle="Emergency Communication"
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
