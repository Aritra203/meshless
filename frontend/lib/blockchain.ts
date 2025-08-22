import { apiCall } from "./api"

export interface WalletInfo {
  address: string
  balance: number
  network: string
  connected: boolean
  provider: "metamask" | "walletconnect" | "coinbase" | null
}

export interface TokenTransaction {
  id: string
  type: "earned" | "spent" | "staked" | "unstaked" | "transferred"
  amount: number
  timestamp: string
  description: string
  txHash: string
  status: "pending" | "confirmed" | "failed"
  gasUsed?: number
  blockNumber?: number
}

export interface StakingInfo {
  stakedAmount: number
  rewards: number
  apy: number
  lockPeriod: number
  unlockDate?: string
  canUnstake: boolean
}

export interface RewardPool {
  id: string
  name: string
  description: string
  totalRewards: number
  participantCount: number
  apy: number
  requirements: string[]
  userEligible: boolean
  userStaked: number
}

// Mock blockchain data
const mockWallet: WalletInfo = {
  address: "0x742d35Cc6634C0532925a3b8D4C0532925a3b8D4",
  balance: 1247,
  network: "MeshNet Testnet",
  connected: false,
  provider: null,
}

const mockTransactions: TokenTransaction[] = [
  {
    id: "tx-1",
    type: "earned",
    amount: 25,
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    description: "Bandwidth sharing reward",
    txHash: "0x1234567890abcdef1234567890abcdef12345678",
    status: "confirmed",
    gasUsed: 21000,
    blockNumber: 12345678,
  },
  {
    id: "tx-2",
    type: "spent",
    amount: -15,
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    description: "Internet session payment",
    txHash: "0xabcdef1234567890abcdef1234567890abcdef12",
    status: "confirmed",
    gasUsed: 25000,
    blockNumber: 12345677,
  },
  {
    id: "tx-3",
    type: "staked",
    amount: 100,
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    description: "Staked tokens for governance",
    txHash: "0x567890abcdef1234567890abcdef1234567890ab",
    status: "confirmed",
    gasUsed: 45000,
    blockNumber: 12345650,
  },
]

const mockStakingInfo: StakingInfo = {
  stakedAmount: 500,
  rewards: 47.5,
  apy: 12.5,
  lockPeriod: 30,
  unlockDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
  canUnstake: false,
}

const mockRewardPools: RewardPool[] = [
  {
    id: "pool-1",
    name: "Provider Rewards",
    description: "Earn tokens by sharing your internet connection",
    totalRewards: 50000,
    participantCount: 1247,
    apy: 15.2,
    requirements: ["Be a verified provider", "Maintain 95% uptime"],
    userEligible: true,
    userStaked: 200,
  },
  {
    id: "pool-2",
    name: "Network Governance",
    description: "Participate in network governance decisions",
    totalRewards: 25000,
    participantCount: 892,
    apy: 8.7,
    requirements: ["Hold minimum 100 tokens", "Complete KYC"],
    userEligible: true,
    userStaked: 300,
  },
]

export const blockchainService = {
  async connectWallet(
    provider: WalletInfo["provider"],
  ): Promise<{ success: boolean; wallet?: WalletInfo; error?: string }> {
    try {
      // This would integrate with actual wallet providers (MetaMask, WalletConnect, etc.)
      // For now, we'll simulate the connection but prepare for real integration
      const response = await apiCall<{ success: boolean; wallet: any }>('/api/blockchain/connect-wallet', {
        method: 'POST',
        body: JSON.stringify({ provider })
      })
      
      if (response.success && response.wallet) {
        const connectedWallet: WalletInfo = {
          address: response.wallet.address,
          balance: response.wallet.balance,
          network: response.wallet.network || "MeshNet Testnet",
          connected: true,
          provider
        }
        
        if (typeof window !== 'undefined') {
          localStorage.setItem("wallet_connected", "true")
          localStorage.setItem("wallet_info", JSON.stringify(connectedWallet))
        }
        
        return { success: true, wallet: connectedWallet }
      }
      
      // Fallback to mock for demo purposes
      return new Promise((resolve) => {
        setTimeout(() => {
          const connectedWallet = { ...mockWallet, connected: true, provider }
          if (typeof window !== 'undefined') {
            localStorage.setItem("wallet_connected", "true")
          }
          resolve({ success: true, wallet: connectedWallet })
        }, 2000)
      })
    } catch (error) {
      console.error("Failed to connect wallet:", error)
      return { success: false, error: "Failed to connect wallet" }
    }
  },

  async disconnectWallet(): Promise<{ success: boolean }> {
    try {
      await apiCall<{ success: boolean }>('/api/blockchain/disconnect-wallet', {
        method: 'POST'
      })
      
      if (typeof window !== 'undefined') {
        localStorage.removeItem("wallet_connected")
        localStorage.removeItem("wallet_info")
      }
      
      return { success: true }
    } catch (error) {
      console.error("Failed to disconnect wallet:", error)
      if (typeof window !== 'undefined') {
        localStorage.removeItem("wallet_connected")
        localStorage.removeItem("wallet_info")
      }
      return { success: true } // Always succeed for disconnect
    }
  },

  async getWalletInfo(): Promise<WalletInfo | null> {
    try {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem("wallet_info")
        if (stored) {
          return JSON.parse(stored)
        }
      }
      
      const response = await apiCall<{ success: boolean; wallet: any }>('/api/blockchain/wallet-info')
      
      if (response.success && response.wallet) {
        return {
          address: response.wallet.address,
          balance: response.wallet.balance,
          network: response.wallet.network || "MeshNet Testnet",
          connected: true,
          provider: response.wallet.provider || "metamask"
        }
      }
      
      return null
    } catch (error) {
      console.error("Failed to get wallet info:", error)
      return null
    }
  },

  async getTransactionHistory(address: string): Promise<TokenTransaction[]> {
    try {
      const response = await apiCall<{ success: boolean; transactions: any[] }>(`/api/blockchain/transactions?address=${address}`)
      
      if (response.success && response.transactions) {
        return response.transactions.map(tx => ({
          id: tx.id || tx.txHash,
          type: tx.type || "transferred",
          amount: tx.amount || 0,
          timestamp: tx.timestamp || tx.createdAt,
          description: tx.description || `${tx.type} transaction`,
          txHash: tx.txHash,
          status: tx.status || "confirmed",
          gasUsed: tx.gasUsed,
          blockNumber: tx.blockNumber
        }))
      }
      
      return mockTransactions
    } catch (error) {
      console.error("Failed to fetch transaction history:", error)
      return mockTransactions
    }
  },

  async getStakingInfo(address: string): Promise<StakingInfo> {
    try {
      const response = await apiCall<{ success: boolean; staking: any }>(`/api/blockchain/staking?address=${address}`)
      
      if (response.success && response.staking) {
        return {
          stakedAmount: response.staking.stakedAmount || 0,
          rewards: response.staking.rewards || 0,
          apy: response.staking.apy || 0,
          lockPeriod: response.staking.lockPeriod || 0,
          unlockDate: response.staking.unlockDate,
          canUnstake: response.staking.canUnstake || false
        }
      }
      
      return mockStakingInfo
    } catch (error) {
      console.error("Failed to fetch staking info:", error)
      return mockStakingInfo
    }
  },

  async getRewardPools(): Promise<RewardPool[]> {
    try {
      const response = await apiCall<{ success: boolean; pools: any[] }>('/api/blockchain/reward-pools')
      
      if (response.success && response.pools) {
        return response.pools.map(pool => ({
          id: pool.id,
          name: pool.name,
          description: pool.description,
          totalRewards: pool.totalRewards || 0,
          participantCount: pool.participantCount || 0,
          apy: pool.apy || 0,
          requirements: pool.requirements || [],
          userEligible: pool.userEligible || false,
          userStaked: pool.userStaked || 0
        }))
      }
      
      return mockRewardPools
    } catch (error) {
      console.error("Failed to fetch reward pools:", error)
      return mockRewardPools
    }
  },

  async getTokenStats(): Promise<{ balance: number; earned: number; spent: number }> {
    try {
      const response = await apiCall<{ success: boolean; stats: any }>('/api/blockchain/token-stats')
      
      if (response.success && response.stats) {
        return {
          balance: response.stats.balance || 0,
          earned: response.stats.earned || 0,
          spent: response.stats.spent || 0
        }
      }
      
      return { balance: 1247, earned: 350, spent: 103 }
    } catch (error) {
      console.error("Failed to fetch token stats:", error)
      return { balance: 1247, earned: 350, spent: 103 }
    }
  },

  async stakeTokens(amount: number, poolId: string): Promise<{ success: boolean; txHash?: string; error?: string }> {
    try {
      const response = await apiCall<{ success: boolean; txHash?: string }>('/api/blockchain/stake', {
        method: 'POST',
        body: JSON.stringify({ amount, poolId })
      })
      
      return {
        success: response.success,
        txHash: response.txHash
      }
    } catch (error) {
      console.error("Failed to stake tokens:", error)
      return { success: false, error: "Staking transaction failed" }
    }
  },

  async unstakeTokens(amount: number): Promise<{ success: boolean; txHash?: string; error?: string }> {
    try {
      const response = await apiCall<{ success: boolean; txHash?: string }>('/api/blockchain/unstake', {
        method: 'POST',
        body: JSON.stringify({ amount })
      })
      
      return {
        success: response.success,
        txHash: response.txHash
      }
    } catch (error) {
      console.error("Failed to unstake tokens:", error)
      return { success: false, error: "Unstaking transaction failed" }
    }
  },

  async claimRewards(poolId: string): Promise<{ success: boolean; amount?: number; txHash?: string; error?: string }> {
    try {
      const response = await apiCall<{ success: boolean; amount?: number; txHash?: string }>('/api/blockchain/claim-rewards', {
        method: 'POST',
        body: JSON.stringify({ poolId })
      })
      
      return {
        success: response.success,
        amount: response.amount,
        txHash: response.txHash
      }
    } catch (error) {
      console.error("Failed to claim rewards:", error)
      return { success: false, error: "Claim transaction failed" }
    }
  },

  async sendTokens(to: string, amount: number): Promise<{ success: boolean; txHash?: string; error?: string }> {
    try {
      const response = await apiCall<{ success: boolean; txHash?: string }>('/api/blockchain/send-tokens', {
        method: 'POST',
        body: JSON.stringify({ to, amount })
      })
      
      return {
        success: response.success,
        txHash: response.txHash
      }
    } catch (error) {
      console.error("Failed to send tokens:", error)
      return { success: false, error: "Transfer transaction failed" }
    }
  },
}
