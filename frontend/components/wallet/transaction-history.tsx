"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { blockchainService, type TokenTransaction } from "@/lib/blockchain"
import { History, ExternalLink, TrendingUp, TrendingDown, Lock, Unlock, Send } from "lucide-react"

interface TransactionHistoryProps {
  walletAddress?: string
}

export function TransactionHistory({ walletAddress }: TransactionHistoryProps) {
  const [transactions, setTransactions] = useState<TokenTransaction[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (walletAddress) {
      loadTransactions()
    }
  }, [walletAddress])

  const loadTransactions = async () => {
    if (!walletAddress) return

    try {
      const txHistory = await blockchainService.getTransactionHistory(walletAddress)
      setTransactions(txHistory)
    } catch (error) {
      console.error("Failed to load transaction history:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "earned":
        return <TrendingUp className="w-4 h-4 text-green-500" />
      case "spent":
        return <TrendingDown className="w-4 h-4 text-red-500" />
      case "staked":
        return <Lock className="w-4 h-4 text-blue-500" />
      case "unstaked":
        return <Unlock className="w-4 h-4 text-purple-500" />
      case "transferred":
        return <Send className="w-4 h-4 text-orange-500" />
      default:
        return <History className="w-4 h-4 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      case "pending":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "failed":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  const getAmountColor = (amount: number) => {
    return amount > 0 ? "text-green-500" : "text-red-500"
  }

  const formatTxHash = (hash: string) => {
    return `${hash.slice(0, 8)}...${hash.slice(-6)}`
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-muted-foreground">Loading transaction history...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="w-5 h-5 text-primary" />
          Transaction History
        </CardTitle>
      </CardHeader>
      <CardContent>
        {transactions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No transactions found. Start using the network to see your transaction history!
          </div>
        ) : (
          <div className="space-y-4">
            {transactions.map((tx) => (
              <div key={tx.id} className="p-4 rounded-lg border border-border bg-card/50">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-1">{getTransactionIcon(tx.type)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold capitalize">{tx.type.replace("_", " ")}</h3>
                        <Badge variant="outline" className={getStatusColor(tx.status)}>
                          {tx.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{tx.description}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{new Date(tx.timestamp).toLocaleString()}</span>
                        <div className="flex items-center gap-1">
                          <span>Tx: {formatTxHash(tx.txHash)}</span>
                          <Button variant="ghost" size="sm" className="h-4 w-4 p-0">
                            <ExternalLink className="w-3 h-3" />
                          </Button>
                        </div>
                        {tx.blockNumber && <span>Block: {tx.blockNumber.toLocaleString()}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold ${getAmountColor(tx.amount)}`}>
                      {tx.amount > 0 ? "+" : ""}
                      {tx.amount.toLocaleString()} MESH
                    </div>
                    {tx.gasUsed && (
                      <div className="text-xs text-muted-foreground">Gas: {tx.gasUsed.toLocaleString()}</div>
                    )}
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
