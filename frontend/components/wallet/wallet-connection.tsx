"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { blockchainService, type WalletInfo } from "@/lib/blockchain"
import { Wallet, Zap, Copy, ExternalLink, CheckCircle } from "lucide-react"

interface WalletConnectionProps {
  onWalletConnected?: (wallet: WalletInfo) => void
}

export function WalletConnection({ onWalletConnected }: WalletConnectionProps) {
  const [wallet, setWallet] = useState<WalletInfo | null>(null)
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    checkWalletConnection()
  }, [])

  const checkWalletConnection = async () => {
    try {
      const walletInfo = await blockchainService.getWalletInfo()
      if (walletInfo) {
        setWallet(walletInfo)
        onWalletConnected?.(walletInfo)
      }
    } catch (error) {
      console.error("Failed to check wallet connection:", error)
    }
  }

  const handleConnectWallet = async (provider: WalletInfo["provider"]) => {
    setIsConnecting(true)
    setError("")

    try {
      const result = await blockchainService.connectWallet(provider)
      if (result.success && result.wallet) {
        setWallet(result.wallet)
        localStorage.setItem("wallet_connected", "true")
        onWalletConnected?.(result.wallet)
      } else {
        setError(result.error || "Failed to connect wallet")
      }
    } catch (err) {
      setError("An unexpected error occurred")
    } finally {
      setIsConnecting(false)
    }
  }

  const handleDisconnectWallet = async () => {
    try {
      await blockchainService.disconnectWallet()
      setWallet(null)
      localStorage.removeItem("wallet_connected")
    } catch (error) {
      console.error("Failed to disconnect wallet:", error)
    }
  }

  const copyAddress = () => {
    if (wallet?.address) {
      navigator.clipboard.writeText(wallet.address)
    }
  }

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`
  }

  if (wallet?.connected) {
    return (
      <Card className="network-glow">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5 text-primary" />
            Connected Wallet
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-sm">{formatAddress(wallet.address)}</span>
                <Button variant="ghost" size="sm" onClick={copyAddress}>
                  <Copy className="w-3 h-3" />
                </Button>
                <Button variant="ghost" size="sm">
                  <ExternalLink className="w-3 h-3" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Connected
                </Badge>
                <span className="text-sm text-muted-foreground">{wallet.network}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg bg-background/50">
            <div>
              <div className="text-2xl font-bold text-yellow-500 flex items-center gap-2">
                <Zap className="w-5 h-5" />
                {wallet.balance.toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground">MESH Tokens</div>
            </div>
            <Button variant="outline" onClick={handleDisconnectWallet}>
              Disconnect
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-yellow-500/50 bg-yellow-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="w-5 h-5 text-yellow-500" />
          Connect Wallet
        </CardTitle>
        <CardDescription>Connect your wallet to access blockchain features and manage tokens</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && <div className="text-destructive text-sm p-3 rounded-lg bg-destructive/10">{error}</div>}

        <div className="grid gap-3">
          <Button
            onClick={() => handleConnectWallet("metamask")}
            disabled={isConnecting}
            className="w-full justify-start h-12"
            variant="outline"
          >
            <div className="w-6 h-6 mr-3 bg-orange-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">M</span>
            </div>
            MetaMask
          </Button>

          <Button
            onClick={() => handleConnectWallet("walletconnect")}
            disabled={isConnecting}
            className="w-full justify-start h-12"
            variant="outline"
          >
            <div className="w-6 h-6 mr-3 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">W</span>
            </div>
            WalletConnect
          </Button>

          <Button
            onClick={() => handleConnectWallet("coinbase")}
            disabled={isConnecting}
            className="w-full justify-start h-12"
            variant="outline"
          >
            <div className="w-6 h-6 mr-3 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">C</span>
            </div>
            Coinbase Wallet
          </Button>
        </div>

        {isConnecting && (
          <div className="text-center py-4">
            <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
            <p className="text-sm text-muted-foreground">Connecting to wallet...</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
