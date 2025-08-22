"use client"

import { useState } from "react"
import { LoginForm } from "@/components/auth/login-form"
import { RegisterForm } from "@/components/auth/register-form"
import { Button } from "@/components/ui/button"
import { Wifi, Shield, Users, Zap } from "lucide-react"

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left side - Branding */}
        <div className="space-y-8 text-center lg:text-left">
          <div className="space-y-4">
            <h1 className="text-4xl lg:text-6xl font-bold">
              <span className="mesh-gradient bg-clip-text text-transparent">MeshNet</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-lg">
              Decentralized internet sharing platform. Connect, share, and earn tokens while building a resilient mesh
              network.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-md mx-auto lg:mx-0">
            <div className="text-center p-4 rounded-lg bg-card/50 border border-border">
              <Wifi className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-sm font-medium">Mesh Network</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-card/50 border border-border">
              <Shield className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-sm font-medium">Secure P2P</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-card/50 border border-border">
              <Users className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-sm font-medium">Community</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-card/50 border border-border">
              <Zap className="w-8 h-8 mx-auto mb-2 text-primary" />
              <p className="text-sm font-medium">Token Rewards</p>
            </div>
          </div>
        </div>

        {/* Right side - Auth Forms */}
        <div className="space-y-6">
          {isLogin ? <LoginForm /> : <RegisterForm />}

          <div className="text-center">
            <p className="text-muted-foreground">{isLogin ? "Don't have an account?" : "Already have an account?"}</p>
            <Button variant="link" onClick={() => setIsLogin(!isLogin)} className="text-primary hover:text-primary/80">
              {isLogin ? "Create Account" : "Sign In"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
