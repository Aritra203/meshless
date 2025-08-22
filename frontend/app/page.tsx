"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { authService } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Wifi, Shield, Users, Zap, ArrowRight } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to dashboard if already authenticated
    if (authService.isAuthenticated()) {
      router.push("/dashboard")
    }
  }, [router])

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-background" />
        <div className="relative container mx-auto px-4 py-20 text-center">
          <div className="space-y-8 max-w-4xl mx-auto">
            <h1 className="text-5xl lg:text-7xl font-bold">
              <span className="mesh-gradient bg-clip-text text-transparent">MeshNet</span>
            </h1>
            <p className="text-xl lg:text-2xl text-muted-foreground max-w-2xl mx-auto">
              The future of decentralized internet sharing. Connect peers, share bandwidth, and earn tokens while
              building a resilient mesh network.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/auth">
                <Button size="lg" className="mesh-gradient hover:opacity-90 transition-opacity">
                  Get Started
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Button
                size="lg"
                variant="outline"
                className="border-primary text-primary hover:bg-primary/10 bg-transparent"
              >
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Decentralized Internet Infrastructure</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join a community-driven network that puts control back in your hands
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center p-6 rounded-xl bg-card border border-border network-glow">
              <Wifi className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-semibold mb-2">Mesh Network</h3>
              <p className="text-muted-foreground">
                Connect directly with peers in your area for resilient internet access
              </p>
            </div>

            <div className="text-center p-6 rounded-xl bg-card border border-border network-glow">
              <Shield className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-semibold mb-2">Secure P2P</h3>
              <p className="text-muted-foreground">End-to-end encrypted connections with built-in privacy protection</p>
            </div>

            <div className="text-center p-6 rounded-xl bg-card border border-border network-glow">
              <Users className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-semibold mb-2">Community Driven</h3>
              <p className="text-muted-foreground">Join a global community of internet freedom advocates</p>
            </div>

            <div className="text-center p-6 rounded-xl bg-card border border-border network-glow">
              <Zap className="w-12 h-12 mx-auto mb-4 text-primary" />
              <h3 className="text-xl font-semibold mb-2">Token Rewards</h3>
              <p className="text-muted-foreground">Earn tokens by sharing bandwidth and contributing to the network</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
