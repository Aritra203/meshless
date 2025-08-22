import { apiCall } from "./api"

export interface ConsumerMetrics {
  totalDataUsed: string
  totalTokensSpent: number
  sessionsJoined: number
  averageSessionDuration: string
  favoriteProviders: number
  currentMonthSpending: number
  dataUsageThisMonth: string
  averageSpeed: string
  reliabilityScore: number
  monthlySpending: number[]
  dailyUsage: { date: string; data: number; cost: number }[]
}

export interface ConsumerSession {
  id: string
  providerName: string
  sessionTitle: string
  joinedAt: string
  leftAt?: string
  dataUsed: string
  tokensSpent: number
  averageSpeed: string
  quality: "excellent" | "good" | "fair" | "poor"
  status: "active" | "completed" | "disconnected"
}

export interface ConsumerPreferences {
  maxHourlySpending: number
  preferredProviders: string[]
  autoConnectToTrusted: boolean
  qualityThreshold: "high" | "medium" | "low"
  dataUsageAlerts: boolean
  spendingAlerts: boolean
  emergencyReserve: number
  preferredSessionTypes: string[]
}

export interface FavoriteProvider {
  id: string
  name: string
  averageRating: number
  averageSpeed: string
  reliability: number
  totalSessions: number
  lastUsed: string
}

export const consumerService = {
  async getConsumerMetrics(consumerId: string): Promise<ConsumerMetrics> {
    try {
      const response = await apiCall<{ success: boolean; metrics: any }>(`/api/consumer/metrics/${consumerId}`)
      
      if (response.success && response.metrics) {
        return {
          totalDataUsed: response.metrics.totalDataUsed || "0 GB",
          totalTokensSpent: response.metrics.totalTokensSpent || 0,
          sessionsJoined: response.metrics.sessionsJoined || 0,
          averageSessionDuration: response.metrics.averageSessionDuration || "0m",
          favoriteProviders: response.metrics.favoriteProviders || 0,
          currentMonthSpending: response.metrics.currentMonthSpending || 0,
          dataUsageThisMonth: response.metrics.dataUsageThisMonth || "0 GB",
          averageSpeed: response.metrics.averageSpeed || "0 Mbps",
          reliabilityScore: response.metrics.reliabilityScore || 85,
          monthlySpending: response.metrics.monthlySpending || [],
          dailyUsage: response.metrics.dailyUsage || []
        }
      }
      
      // Return empty metrics if no data
      return {
        totalDataUsed: "0 GB",
        totalTokensSpent: 0,
        sessionsJoined: 0,
        averageSessionDuration: "0m",
        favoriteProviders: 0,
        currentMonthSpending: 0,
        dataUsageThisMonth: "0 GB",
        averageSpeed: "0 Mbps",
        reliabilityScore: 85,
        monthlySpending: [],
        dailyUsage: []
      }
    } catch (error) {
      console.error("Failed to fetch consumer metrics:", error)
      // Return empty metrics instead of mock data
      return {
        totalDataUsed: "0 GB",
        totalTokensSpent: 0,
        sessionsJoined: 0,
        averageSessionDuration: "0m",
        favoriteProviders: 0,
        currentMonthSpending: 0,
        dataUsageThisMonth: "0 GB",
        averageSpeed: "0 Mbps",
        reliabilityScore: 85,
        monthlySpending: [],
        dailyUsage: []
      }
    }
  },

  async getConsumerSessions(consumerId: string): Promise<ConsumerSession[]> {
    try {
      const response = await apiCall<{ success: boolean; sessions: any[] }>(`/api/consumer/sessions/${consumerId}`)
      
      if (response.success && response.sessions) {
        return response.sessions.map(session => ({
          id: session.id || session.sessionId,
          providerName: session.providerName || "Unknown Provider",
          sessionTitle: session.sessionTitle || "Internet Session",
          joinedAt: session.joinedAt || session.createdAt,
          leftAt: session.leftAt || session.endedAt,
          dataUsed: session.dataUsed || "0 MB",
          tokensSpent: session.tokensSpent || 0,
          averageSpeed: session.averageSpeed || "0 Mbps",
          quality: session.quality || "good",
          status: session.status || "completed"
        }))
      }
      
      return []
    } catch (error) {
      console.error("Failed to fetch consumer sessions:", error)
      return []
    }
  },

  async getFavoriteProviders(consumerId: string): Promise<FavoriteProvider[]> {
    try {
      const response = await apiCall<{ success: boolean; providers: any[] }>(`/api/mesh/favorites?consumerId=${consumerId}`)
      
      if (response.success && response.providers) {
        return response.providers.map(provider => ({
          id: provider.peerId || provider.id,
          name: provider.name || `Provider ${provider.peerId}`,
          averageRating: provider.reputation || 4.2,
          averageSpeed: provider.averageSpeed || "50 Mbps",
          reliability: provider.reliability || 95,
          totalSessions: provider.totalSessions || 0,
          lastUsed: provider.lastUsed || new Date().toISOString()
        }))
      }
      
      return []
    } catch (error) {
      console.error("Failed to fetch favorite providers:", error)
      return []
    }
  },

  async getConsumerPreferences(consumerId: string): Promise<ConsumerPreferences> {
    try {
      const response = await apiCall<{ success: boolean; preferences: any }>(`/api/consumer/preferences?userId=${consumerId}`)
      
      if (response.success && response.preferences) {
        return {
          maxHourlySpending: response.preferences.maxHourlySpending || 20,
          preferredProviders: response.preferences.preferredProviders || [],
          autoConnectToTrusted: response.preferences.autoConnectToTrusted !== false,
          qualityThreshold: response.preferences.qualityThreshold || "high",
          dataUsageAlerts: response.preferences.dataUsageAlerts !== false,
          spendingAlerts: response.preferences.spendingAlerts !== false,
          emergencyReserve: response.preferences.emergencyReserve || 50,
          preferredSessionTypes: response.preferences.preferredSessionTypes || ["fiber", "high-speed"]
        }
      }
      
      // Return default preferences if no data
      return {
        maxHourlySpending: 20,
        preferredProviders: [],
        autoConnectToTrusted: true,
        qualityThreshold: "high",
        dataUsageAlerts: true,
        spendingAlerts: true,
        emergencyReserve: 50,
        preferredSessionTypes: ["fiber", "high-speed"]
      }
    } catch (error) {
      console.error("Failed to fetch consumer preferences:", error)
      return {
        maxHourlySpending: 20,
        preferredProviders: [],
        autoConnectToTrusted: true,
        qualityThreshold: "high",
        dataUsageAlerts: true,
        spendingAlerts: true,
        emergencyReserve: 50,
        preferredSessionTypes: ["fiber", "high-speed"]
      }
    }
  },

  async updateConsumerPreferences(consumerId: string, preferences: ConsumerPreferences): Promise<{ success: boolean }> {
    try {
      const response = await apiCall<{ success: boolean }>('/api/consumer/preferences', {
        method: 'PUT',
        body: JSON.stringify({ userId: consumerId, preferences })
      })
      
      return { success: response.success }
    } catch (error) {
      console.error("Failed to update consumer preferences:", error)
      return { success: false }
    }
  },

  async addFavoriteProvider(consumerId: string, providerId: string): Promise<{ success: boolean }> {
    try {
      const response = await apiCall<{ success: boolean }>('/api/mesh/favorites', {
        method: 'POST',
        body: JSON.stringify({ consumerId, providerId })
      })
      
      return { success: response.success }
    } catch (error) {
      console.error("Failed to add favorite provider:", error)
      return { success: false }
    }
  },

  async removeFavoriteProvider(consumerId: string, providerId: string): Promise<{ success: boolean }> {
    try {
      const response = await apiCall<{ success: boolean }>(`/api/mesh/favorites/${providerId}`, {
        method: 'DELETE',
        body: JSON.stringify({ consumerId })
      })
      
      return { success: response.success }
    } catch (error) {
      console.error("Failed to remove favorite provider:", error)
      return { success: false }
    }
  },

  // New mesh network methods
  async findProviders(location?: { lat: number; lng: number }, requiredBandwidth?: number): Promise<any[]> {
    try {
      const response = await apiCall<{ success: boolean; providers: any[] }>('/api/mesh/find-provider', {
        method: 'POST',
        body: JSON.stringify({ location, requiredBandwidth })
      })
      
      return response.success ? response.providers : []
    } catch (error) {
      console.error("Failed to find providers:", error)
      return []
    }
  },

  async connectToProvider(providerId: string, consumerId: string): Promise<{ success: boolean; sessionId?: string }> {
    try {
      const response = await apiCall<{ success: boolean; sessionId?: string }>('/api/mesh/sessions/start', {
        method: 'POST',
        body: JSON.stringify({ providerId, consumerId })
      })
      
      return { 
        success: response.success, 
        sessionId: response.sessionId 
      }
    } catch (error) {
      console.error("Failed to connect to provider:", error)
      return { success: false }
    }
  },

  async getActivePeers(): Promise<any[]> {
    try {
      const response = await apiCall<{ success: boolean; peers: any[] }>('/api/mesh/peers')
      
      return response.success ? response.peers : []
    } catch (error) {
      console.error("Failed to fetch active peers:", error)
      return []
    }
  },
}
