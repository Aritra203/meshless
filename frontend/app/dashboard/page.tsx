"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { authService } from "@/lib/auth"
import { NetworkMap } from "@/components/dashboard/network-map"
import { NetworkStats } from "@/components/dashboard/network-stats"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { Button } from "@/components/ui/button"
import {
  LogOut,
  Settings,
  Bell,
  Share,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Wallet,
  Crown,
  Zap,
} from "lucide-react"
import Link from "next/link"

export default function DashboardPage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to auth if not authenticated
    if (!authService.isAuthenticated()) {
      router.push("/auth")
    }
  }, [router])

  const handleLogout = async () => {
    await authService.logout()
    router.push("/")
  }

  const user = authService.getCurrentUserSync()

  if (!user) {
    return null // Will redirect to auth
  }

  return (
    <div className="min-h-screen">
      <header className="glass-card-active sticky top-0 z-50 border-b border-white/10">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-accent neon-glow-aqua flex items-center justify-center">
                  <Zap className="w-4 h-4 text-primary-foreground" />
                </div>
                <h1 className="text-2xl font-display text-glow bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  MeshNet
                </h1>
              </div>
              <div className="text-sm text-muted-foreground">
                Welcome back, <span className="font-medium text-primary font-display">{user.name}</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/wallet">
                <Button
                  variant="ghost"
                  size="sm"
                  className="glass-card hover:neon-glow-aqua transition-all duration-300 shimmer-effect"
                >
                  <Wallet className="w-4 h-4 mr-2" />
                  Wallet
                </Button>
              </Link>
              {user.role === "admin" && (
                <Link href="/admin">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="glass-card hover:neon-glow-violet transition-all duration-300 shimmer-effect"
                  >
                    <Crown className="w-4 h-4 mr-2" />
                    Admin
                  </Button>
                </Link>
              )}
              {(user.role === "consumer" || user.role === "admin") && (
                <Link href="/consumer">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="glass-card hover:neon-glow-aqua transition-all duration-300 shimmer-effect"
                  >
                    <TrendingDown className="w-4 h-4 mr-2" />
                    Consumer
                  </Button>
                </Link>
              )}
              {(user.role === "provider" || user.role === "admin") && (
                <Link href="/provider">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="glass-card hover:neon-glow-aqua transition-all duration-300 shimmer-effect"
                  >
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Provider
                  </Button>
                </Link>
              )}
              <Link href="/emergency">
                <Button
                  variant="ghost"
                  size="sm"
                  className="glass-card hover:neon-glow-coral transition-all duration-300 shimmer-effect"
                >
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Emergency
                </Button>
              </Link>
              <Link href="/sessions">
                <Button
                  variant="ghost"
                  size="sm"
                  className="bg-gradient-to-r from-primary to-accent text-primary-foreground hover:opacity-90 transition-all duration-300 shimmer-effect"
                >
                  <Share className="w-4 h-4 mr-2" />
                  Sessions
                </Button>
              </Link>
              <Button variant="ghost" size="sm" className="glass-card hover:neon-glow-aqua transition-all duration-300">
                <Bell className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" className="glass-card hover:neon-glow-aqua transition-all duration-300">
                <Settings className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="glass-card hover:neon-glow-coral transition-all duration-300"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-12">
        <div className="space-y-12">
          {/* Network Statistics */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-display text-glow">Network Overview</h2>
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
            </div>
            <NetworkStats />
          </section>

          {/* Network Map and Activity */}
          <section className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-display text-glow">Live Mesh Network</h2>
                <div className="px-3 py-1 rounded-full bg-primary/20 text-primary text-xs font-display border border-primary/30">
                  LIVE
                </div>
              </div>
              <NetworkMap />
            </div>
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-display text-glow">Recent Activity</h2>
                <div className="w-2 h-2 rounded-full bg-accent animate-pulse"></div>
              </div>
              <RecentActivity />
            </div>
          </section>
        </div>
      </main>

      <Link href="/emergency">
        <button className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-destructive hover:bg-destructive/90 pulse-heartbeat transition-all duration-300 flex items-center justify-center z-40 shadow-2xl">
          <AlertTriangle className="w-6 h-6 text-white" />
        </button>
      </Link>
    </div>
  )
}
