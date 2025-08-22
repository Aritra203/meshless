// Admin API functions and data management
export interface AdminUser {
  id: string
  email: string
  role: "consumer" | "provider" | "admin"
  status: "active" | "blocked" | "suspended"
  joinedAt: string
  lastActive: string
  totalSessions: number
  reputation: number
}

export interface NetworkStats {
  totalNodes: number
  activeNodes: number
  totalSessions: number
  activeSessions: number
  totalBandwidth: string
  emergencyAlerts: number
  uptime: string
}

export interface EmergencyAlert {
  id: string
  userId: string
  userName: string
  message: string
  location: { lat: number; lng: number }
  timestamp: string
  status: "pending" | "acknowledged" | "resolved"
  priority: "low" | "medium" | "high" | "critical"
}

export interface TokenStats {
  totalSupply: number
  circulating: number
  totalRewards: number
  pendingRewards: number
  burnedTokens: number
  stakingPool: number
}

// Mock admin API functions
export const adminAPI = {
  async getUsers(): Promise<AdminUser[]> {
    // Simulate API call
    return [
      {
        id: "1",
        email: "john@example.com",
        role: "provider",
        status: "active",
        joinedAt: "2024-01-15",
        lastActive: "2024-01-20",
        totalSessions: 45,
        reputation: 4.8,
      },
      {
        id: "2",
        email: "sarah@example.com",
        role: "consumer",
        status: "active",
        joinedAt: "2024-01-18",
        lastActive: "2024-01-20",
        totalSessions: 23,
        reputation: 4.6,
      },
      {
        id: "3",
        email: "suspicious@example.com",
        role: "consumer",
        status: "active",
        joinedAt: "2024-01-19",
        lastActive: "2024-01-20",
        totalSessions: 2,
        reputation: 2.1,
      },
    ]
  },

  async blockUser(userId: string): Promise<void> {
    console.log(`[v0] Blocking user ${userId}`)
    // Simulate API call
  },

  async generateProviderCode(): Promise<string> {
    return `PROV-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
  },

  async getNetworkStats(): Promise<NetworkStats> {
    return {
      totalNodes: 1247,
      activeNodes: 892,
      totalSessions: 3456,
      activeSessions: 234,
      totalBandwidth: "45.2 TB",
      emergencyAlerts: 3,
      uptime: "99.7%",
    }
  },

  async getEmergencyAlerts(): Promise<EmergencyAlert[]> {
    return [
      {
        id: "1",
        userId: "123",
        userName: "Emergency User",
        message: "Power outage in downtown area, need communication relay",
        location: { lat: 40.7128, lng: -74.006 },
        timestamp: "2024-01-20T10:30:00Z",
        status: "pending",
        priority: "high",
      },
      {
        id: "2",
        userId: "456",
        userName: "Rescue Team",
        message: "Search and rescue operation, need mesh network coverage",
        location: { lat: 40.7589, lng: -73.9851 },
        timestamp: "2024-01-20T09:15:00Z",
        status: "acknowledged",
        priority: "critical",
      },
    ]
  },

  async getTokenStats(): Promise<TokenStats> {
    return {
      totalSupply: 1000000,
      circulating: 750000,
      totalRewards: 125000,
      pendingRewards: 5000,
      burnedTokens: 25000,
      stakingPool: 200000,
    }
  },
}
