"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Shield, Activity, AlertTriangle, Coins, Users, Crown } from "lucide-react"
import { UserManagement } from "@/components/admin/user-management"
import { NetworkHealth } from "@/components/admin/network-health"
import { EmergencyOversight } from "@/components/admin/emergency-oversight"
import { TokenEconomy } from "@/components/admin/token-economy"
import { useAuth } from "@/lib/auth"
import { useRouter } from "next/navigation"

export default function AdminPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    if (!user || user.role !== "admin") {
      router.push("/auth")
      return
    }
  }, [user, router])

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <Card className="border-red-500/20 bg-red-500/5">
          <CardContent className="p-8 text-center">
            <Shield className="h-12 w-12 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-red-400 mb-2">Access Denied</h2>
            <p className="text-gray-400 mb-4">Admin privileges required to access this page.</p>
            <Button onClick={() => router.push("/auth")} className="bg-emerald-600 hover:bg-emerald-700">
              Return to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Crown className="h-8 w-8 text-emerald-400" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
          </div>
          <p className="text-gray-400">Comprehensive oversight and management of the mesh network</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 bg-gray-900/50 border border-emerald-500/20">
            <TabsTrigger
              value="users"
              className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400"
            >
              <Users className="h-4 w-4 mr-2" />
              Users
            </TabsTrigger>
            <TabsTrigger
              value="network"
              className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400"
            >
              <Activity className="h-4 w-4 mr-2" />
              Network
            </TabsTrigger>
            <TabsTrigger
              value="emergency"
              className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400"
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Emergency
            </TabsTrigger>
            <TabsTrigger
              value="tokens"
              className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400"
            >
              <Coins className="h-4 w-4 mr-2" />
              Tokens
            </TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-6">
            <UserManagement />
          </TabsContent>

          <TabsContent value="network" className="space-y-6">
            <NetworkHealth />
          </TabsContent>

          <TabsContent value="emergency" className="space-y-6">
            <EmergencyOversight />
          </TabsContent>

          <TabsContent value="tokens" className="space-y-6">
            <TokenEconomy />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
