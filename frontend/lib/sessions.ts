import { apiCall } from "./api"

export interface SharingSession {
  id: string
  providerId: string
  providerName: string
  title: string
  description: string
  maxBandwidth: string
  availableBandwidth: string
  pricePerHour: number
  duration: number // in hours
  maxUsers: number
  currentUsers: number
  status: "active" | "paused" | "ended" | "pending"
  createdAt: string
  endTime: string
  location: string
  signalStrength: number
  tokensEarned: number
  connectedUsers: string[]
}

export interface SessionConnection {
  sessionId: string
  userId: string
  userName: string
  connectedAt: string
  bandwidthUsed: string
  tokensSpent: number
  status: "connected" | "disconnected"
}

class SessionService {
  async createSession(
    session: Omit<SharingSession, "id" | "createdAt" | "endTime" | "tokensEarned" | "connectedUsers" | "currentUsers" | "status">
  ): Promise<SharingSession> {
    try {
      const response = await apiCall<{ success: boolean; session: any }>('/api/mesh/sessions/start', {
        method: 'POST',
        body: JSON.stringify({
          providerId: session.providerId,
          title: session.title,
          description: session.description,
          maxBandwidth: session.maxBandwidth,
          pricePerHour: session.pricePerHour,
          duration: session.duration,
          maxUsers: session.maxUsers,
          location: session.location
        })
      })

      if (response.success && response.session) {
        return {
          ...session,
          id: response.session.sessionId || response.session._id,
          createdAt: response.session.startTime || new Date().toISOString(),
          endTime: response.session.endTime || new Date(Date.now() + session.duration * 60 * 60 * 1000).toISOString(),
          tokensEarned: 0,
          connectedUsers: [],
          currentUsers: 0,
          status: "active"
        }
      }
      
      throw new Error('Failed to create session')
    } catch (error) {
      console.error('Failed to create session:', error)
      throw error
    }
  }

  async getActiveSessions(): Promise<SharingSession[]> {
    try {
      const response = await apiCall<{ success: boolean; sessions: any[] }>('/api/mesh/sessions/active')
      
      if (response.success && response.sessions) {
        return response.sessions.map(session => ({
          id: session.sessionId || session._id,
          providerId: session.providerId?._id || session.providerId,
          providerName: session.providerId?.name || 'Unknown Provider',
          title: session.title || 'Internet Sharing Session',
          description: session.description || 'High-speed internet sharing',
          maxBandwidth: session.maxBandwidth || '50 Mbps',
          availableBandwidth: session.availableBandwidth || session.maxBandwidth || '50 Mbps',
          pricePerHour: session.pricePerHour || 5,
          duration: session.duration || 2,
          maxUsers: session.maxUsers || 3,
          currentUsers: session.connectedUsers?.length || 0,
          status: session.status || 'active',
          createdAt: session.createdAt,
          endTime: session.endTime || new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
          location: session.location || 'Location not specified',
          signalStrength: session.signalStrength || 85,
          tokensEarned: session.tokensEarned || 0,
          connectedUsers: session.connectedUsers || []
        }))
      }

      // Fallback to mesh peers if no sessions endpoint
      const peersResponse = await apiCall<{ success: boolean; peers: any[] }>('/api/mesh/peers')
      
      if (peersResponse.success && peersResponse.peers) {
        return peersResponse.peers
          .filter(peer => peer.isOnline && peer.serviceType === 'bandwidth_sharing')
          .map(peer => ({
            id: peer.peerId,
            providerId: peer.peerId,
            providerName: peer.name || peer.peerId,
            title: `${peer.deviceType || 'Internet'} Share`,
            description: `Sharing connection via ${peer.deviceType || 'device'}`,
            maxBandwidth: `${peer.bandwidth || 50} Mbps`,
            availableBandwidth: `${Math.floor((peer.bandwidth || 50) * 0.8)} Mbps`,
            pricePerHour: peer.pricePerHour || 5,
            duration: 4,
            maxUsers: peer.maxConnections || 5,
            currentUsers: peer.activeConnections || 0,
            status: "active" as const,
            createdAt: peer.lastSeen || new Date().toISOString(),
            endTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
            location: peer.location || "Unknown",
            signalStrength: peer.signalStrength || 85,
            tokensEarned: peer.tokensEarned || 0,
            connectedUsers: peer.connectedPeers || [],
          }))
      }

      return []
    } catch (error) {
      console.error('Failed to fetch active sessions:', error)
      return []
    }
  }

  async getUserSessions(userId: string): Promise<SharingSession[]> {
    try {
      const response = await apiCall<{ success: boolean; sessions: any[] }>(`/api/mesh/sessions/user/${userId}`)
      
      if (response.success && response.sessions) {
        return response.sessions.map(session => ({
          id: session.sessionId || session._id,
          providerId: session.providerId?._id || session.providerId,
          providerName: session.providerId?.name || 'Unknown Provider',
          title: session.title || 'Internet Sharing Session',
          description: session.description || 'High-speed internet sharing',
          maxBandwidth: session.maxBandwidth || '50 Mbps',
          availableBandwidth: session.availableBandwidth || session.maxBandwidth || '50 Mbps',
          pricePerHour: session.pricePerHour || 5,
          duration: session.duration || 2,
          maxUsers: session.maxUsers || 3,
          currentUsers: session.connectedUsers?.length || 0,
          status: session.status || 'active',
          createdAt: session.createdAt,
          endTime: session.endTime || new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
          location: session.location || 'Location not specified',
          signalStrength: session.signalStrength || 85,
          tokensEarned: session.tokensEarned || 0,
          connectedUsers: session.connectedUsers || []
        }))
      }

      return []
    } catch (error) {
      console.error('Failed to fetch user sessions:', error)
      return []
    }
  }

  async joinSession(
    sessionId: string,
    userId: string,
    userName: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await apiCall<{ success: boolean; error?: string }>(`/api/mesh/sessions/${sessionId}/join`, {
        method: 'POST',
        body: JSON.stringify({
          userId,
          userName
        })
      })

      return response
    } catch (error) {
      console.error('Failed to join session:', error)
      return { success: false, error: 'Failed to join session. Please try again.' }
    }
  }

  async leaveSession(sessionId: string, userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await apiCall<{ success: boolean; error?: string }>(`/api/mesh/sessions/${sessionId}/leave`, {
        method: 'POST',
        body: JSON.stringify({
          userId
        })
      })

      return response
    } catch (error) {
      console.error('Failed to leave session:', error)
      return { success: false, error: 'Failed to leave session. Please try again.' }
    }
  }

  async endSession(sessionId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await apiCall<{ success: boolean; error?: string }>(`/api/mesh/sessions/${sessionId}/end`, {
        method: 'POST'
      })

      return response
    } catch (error) {
      console.error('Failed to end session:', error)
      return { success: false, error: 'Failed to end session. Please try again.' }
    }
  }

  async getSessionConnections(sessionId: string): Promise<SessionConnection[]> {
    try {
      const response = await apiCall<{ success: boolean; connections: any[] }>(`/api/mesh/sessions/${sessionId}/connections`)
      
      if (response.success && response.connections) {
        return response.connections.map(conn => ({
          sessionId: conn.sessionId,
          userId: conn.userId,
          userName: conn.userName,
          connectedAt: conn.connectedAt,
          bandwidthUsed: conn.bandwidthUsed || '0 MB',
          tokensSpent: conn.tokensSpent || 0,
          status: conn.status || 'connected'
        }))
      }

      return []
    } catch (error) {
      console.error('Failed to fetch session connections:', error)
      return []
    }
  }
}

export const sessionService = new SessionService()
