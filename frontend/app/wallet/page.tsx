"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authService } from "@/lib/auth"
import { WalletConnection } from "@/components/wallet/wallet-connection"
import { TransactionHistory } from "@/components/wallet/transaction-history"
import { StakingInterface } from "@/components/wallet/staking-interface"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Wallet } from "lucide-react"
import Link from "next/link"
import type { WalletInfo } from "@/lib/blockchain"

export default function WalletPage() {
  const router = useRouter()
  const [connectedWallet, setConnectedWallet] = useState<WalletInfo | null>(null)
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

  const handleWalletConnected = (wallet: WalletInfo) => {
    setConnectedWallet(wallet)
  }

  const handleTransactionSubmitted = () => {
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
            <h1 className="text-2xl font-bold mesh-gradient bg-clip-text text-transparent flex items-center gap-2">
              <Wallet className="w-6 h-6" />
              Blockchain Wallet
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Wallet Connection */}
          <section>
            <WalletConnection onWalletConnected={handleWalletConnected} />
          </section>

          {/* Wallet Features */}
          {connectedWallet?.connected && (
            <Tabs defaultValue="transactions" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="transactions">Transaction History</TabsTrigger>
                <TabsTrigger value="staking">Staking & Rewards</TabsTrigger>
              </TabsList>

              <TabsContent value="transactions" className="space-y-6">
                <TransactionHistory walletAddress={connectedWallet.address} key={refreshKey} />
              </TabsContent>

              <TabsContent value="staking" className="space-y-6">
                <StakingInterface
                  walletAddress={connectedWallet.address}
                  onTransactionSubmitted={handleTransactionSubmitted}
                />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </main>
    </div>
  )
}
