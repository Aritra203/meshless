"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { blockchainService, type StakingInfo, type RewardPool } from "@/lib/blockchain"
import { Lock, Unlock, Zap, TrendingUp, Clock, Users } from "lucide-react"

interface StakingInterfaceProps {
  walletAddress?: string
  onTransactionSubmitted?: () => void
}

export function StakingInterface({ walletAddress, onTransactionSubmitted }: StakingInterfaceProps) {
  const [stakingInfo, setStakingInfo] = useState<StakingInfo | null>(null)
  const [rewardPools, setRewardPools] = useState<RewardPool[]>([])
  const [stakeAmount, setStakeAmount] = useState("")
  const [selectedPool, setSelectedPool] = useState<string>("")
  const [isLoading, setIsLoading] = useState(true)
  const [isStaking, setIsStaking] = useState(false)
  const [isUnstaking, setIsUnstaking] = useState(false)
  const [isClaiming, setIsClaiming] = useState(false)

  useEffect(() => {
    if (walletAddress) {
      loadStakingData()
    }
  }, [walletAddress])

  const loadStakingData = async () => {
    if (!walletAddress) return

    try {
      const [stakingData, pools] = await Promise.all([
        blockchainService.getStakingInfo(walletAddress),
        blockchainService.getRewardPools(),
      ])
      setStakingInfo(stakingData)
      setRewardPools(pools)
    } catch (error) {
      console.error("Failed to load staking data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStake = async () => {
    if (!stakeAmount || !selectedPool) return

    setIsStaking(true)
    try {
      const result = await blockchainService.stakeTokens(Number.parseFloat(stakeAmount), selectedPool)
      if (result.success) {
        setStakeAmount("")
        loadStakingData()
        onTransactionSubmitted?.()
      }
    } catch (error) {
      console.error("Failed to stake tokens:", error)
    } finally {
      setIsStaking(false)
    }
  }

  const handleUnstake = async () => {
    if (!stakingInfo) return

    setIsUnstaking(true)
    try {
      const result = await blockchainService.unstakeTokens(stakingInfo.stakedAmount)
      if (result.success) {
        loadStakingData()
        onTransactionSubmitted?.()
      }
    } catch (error) {
      console.error("Failed to unstake tokens:", error)
    } finally {
      setIsUnstaking(false)
    }
  }

  const handleClaimRewards = async (poolId: string) => {
    setIsClaiming(true)
    try {
      const result = await blockchainService.claimRewards(poolId)
      if (result.success) {
        loadStakingData()
        onTransactionSubmitted?.()
      }
    } catch (error) {
      console.error("Failed to claim rewards:", error)
    } finally {
      setIsClaiming(false)
    }
  }

  const getDaysUntilUnlock = () => {
    if (!stakingInfo?.unlockDate) return 0
    const now = new Date()
    const unlock = new Date(stakingInfo.unlockDate)
    const diff = unlock.getTime() - now.getTime()
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  }

  if (isLoading) {
    return (
      <div className="grid gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-muted rounded w-1/4"></div>
              <div className="h-20 bg-muted rounded"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="grid gap-6">
      {/* Current Staking Status */}
      {stakingInfo && (
        <Card className="network-glow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" />
              Your Staking Position
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="text-center p-4 rounded-lg bg-background/50">
                <div className="text-2xl font-bold text-primary">{stakingInfo.stakedAmount.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Staked Tokens</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-background/50">
                <div className="text-2xl font-bold text-green-500">{stakingInfo.rewards.toFixed(2)}</div>
                <div className="text-sm text-muted-foreground">Pending Rewards</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-background/50">
                <div className="text-2xl font-bold text-yellow-500">{stakingInfo.apy}%</div>
                <div className="text-sm text-muted-foreground">Current APY</div>
              </div>
            </div>

            {!stakingInfo.canUnstake && (
              <div className="mb-4 p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                <div className="flex items-center gap-2 text-yellow-600">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm">
                    Tokens locked for {getDaysUntilUnlock()} more days ({stakingInfo.lockPeriod} day lock period)
                  </span>
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                onClick={handleUnstake}
                disabled={!stakingInfo.canUnstake || isUnstaking}
                variant="outline"
                className="flex-1 bg-transparent"
              >
                {isUnstaking ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full mr-2"></div>
                    Unstaking...
                  </>
                ) : (
                  <>
                    <Unlock className="w-4 h-4 mr-2" />
                    Unstake All
                  </>
                )}
              </Button>
              <Button
                onClick={() => handleClaimRewards("pool-1")}
                disabled={stakingInfo.rewards === 0 || isClaiming}
                className="flex-1 mesh-gradient hover:opacity-90 transition-opacity"
              >
                {isClaiming ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                    Claiming...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2" />
                    Claim Rewards
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Reward Pools */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Reward Pools
          </CardTitle>
          <CardDescription>Stake your tokens in different pools to earn rewards</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {rewardPools.map((pool) => (
              <div key={pool.id} className="p-4 rounded-lg border border-border bg-card/50">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">{pool.name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{pool.description}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        <span>{pool.participantCount.toLocaleString()} participants</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Zap className="w-3 h-3" />
                        <span>{pool.totalRewards.toLocaleString()} total rewards</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-500">{pool.apy}% APY</div>
                    {pool.userStaked > 0 && (
                      <div className="text-sm text-muted-foreground">{pool.userStaked} staked</div>
                    )}
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <Label className="text-xs text-muted-foreground">Requirements:</Label>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {pool.requirements.map((req, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <div className="w-1 h-1 bg-primary rounded-full"></div>
                        {req}
                      </li>
                    ))}
                  </ul>
                </div>

                {pool.userEligible ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      placeholder="Amount to stake"
                      value={selectedPool === pool.id ? stakeAmount : ""}
                      onChange={(e) => {
                        setStakeAmount(e.target.value)
                        setSelectedPool(pool.id)
                      }}
                      className="flex-1"
                    />
                    <Button
                      onClick={handleStake}
                      disabled={!stakeAmount || selectedPool !== pool.id || isStaking}
                      className="mesh-gradient hover:opacity-90 transition-opacity"
                    >
                      {isStaking && selectedPool === pool.id ? (
                        <>
                          <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                          Staking...
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4 mr-2" />
                          Stake
                        </>
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground p-2 rounded bg-muted/50">
                    You don't meet the requirements for this pool
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
