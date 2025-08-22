"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Coins, TrendingUp, Award, Flame, Lock, RefreshCw } from "lucide-react"
import { adminAPI, type TokenStats } from "@/lib/admin"

export function TokenEconomy() {
  const [stats, setStats] = useState<TokenStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    loadTokenStats()
  }, [])

  const loadTokenStats = async () => {
    try {
      const tokenStats = await adminAPI.getTokenStats()
      setStats(tokenStats)
    } catch (error) {
      console.error("Failed to load token stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const processRewards = async () => {
    setProcessing(true)
    try {
      // Simulate reward processing
      await new Promise((resolve) => setTimeout(resolve, 2000))
      if (stats) {
        setStats({
          ...stats,
          totalRewards: stats.totalRewards + stats.pendingRewards,
          pendingRewards: 0,
        })
      }
    } catch (error) {
      console.error("Failed to process rewards:", error)
    } finally {
      setProcessing(false)
    }
  }

  if (loading || !stats) {
    return (
      <Card className="border-emerald-500/20">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const circulationRate = (stats.circulating / stats.totalSupply) * 100
  const stakingRate = (stats.stakingPool / stats.circulating) * 100

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="border-emerald-500/20 bg-gradient-to-br from-emerald-500/5 to-transparent">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Total Supply</p>
                <p className="text-2xl font-bold text-emerald-400">{stats.totalSupply.toLocaleString()}</p>
                <p className="text-xs text-gray-500">MESH tokens</p>
              </div>
              <Coins className="h-8 w-8 text-emerald-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Circulating</p>
                <p className="text-2xl font-bold text-blue-400">{stats.circulating.toLocaleString()}</p>
                <p className="text-xs text-gray-500">{circulationRate.toFixed(1)}% of supply</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Staking Pool</p>
                <p className="text-2xl font-bold text-purple-400">{stats.stakingPool.toLocaleString()}</p>
                <p className="text-xs text-gray-500">{stakingRate.toFixed(1)}% staked</p>
              </div>
              <Lock className="h-8 w-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-emerald-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-emerald-400" />
              Reward Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Total Rewards Issued</span>
              <span className="text-emerald-400 font-semibold">{stats.totalRewards.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Pending Rewards</span>
              <span className="text-yellow-400 font-semibold">{stats.pendingRewards.toLocaleString()}</span>
            </div>
            <div className="pt-4">
              <Button
                onClick={processRewards}
                disabled={processing || stats.pendingRewards === 0}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50"
              >
                {processing ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Award className="h-4 w-4 mr-2" />
                    Process Pending Rewards
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-400" />
              Token Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Burned Tokens</span>
              <span className="text-orange-400 font-semibold">{stats.burnedTokens.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Burn Rate</span>
              <span className="text-orange-400 font-semibold">
                {((stats.burnedTokens / stats.totalSupply) * 100).toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-400">Market Health</span>
              <span className="text-emerald-400 font-semibold">Healthy</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-emerald-500/20">
        <CardHeader>
          <CardTitle>Token Distribution Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Circulating Supply</span>
              <div className="flex items-center gap-2">
                <div className="w-32 bg-gray-700 rounded-full h-2">
                  <div className="bg-blue-400 h-2 rounded-full" style={{ width: `${circulationRate}%` }}></div>
                </div>
                <span className="text-sm text-blue-400">{circulationRate.toFixed(1)}%</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Staking Pool</span>
              <div className="flex items-center gap-2">
                <div className="w-32 bg-gray-700 rounded-full h-2">
                  <div className="bg-purple-400 h-2 rounded-full" style={{ width: `${stakingRate}%` }}></div>
                </div>
                <span className="text-sm text-purple-400">{stakingRate.toFixed(1)}%</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-400">Burned Tokens</span>
              <div className="flex items-center gap-2">
                <div className="w-32 bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-orange-400 h-2 rounded-full"
                    style={{ width: `${(stats.burnedTokens / stats.totalSupply) * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm text-orange-400">
                  {((stats.burnedTokens / stats.totalSupply) * 100).toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
