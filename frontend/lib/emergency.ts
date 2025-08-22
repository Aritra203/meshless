import { apiCall } from "./api"

export interface EmergencyContact {
  id: string
  name: string
  relationship: string
  phone?: string
  meshId?: string
  priority: "high" | "medium" | "low"
}

export interface EmergencyMessage {
  id: string
  senderId: string
  senderName: string
  type: "sos" | "medical" | "fire" | "police" | "general"
  message: string
  location?: {
    latitude: number
    longitude: number
    address?: string
  }
  timestamp: string
  status: "sending" | "sent" | "delivered" | "failed"
  priority: "critical" | "high" | "medium"
  recipients: string[]
  hops: number // Number of mesh hops the message has traveled
  batteryLevel?: number
}

export interface EmergencyAlert {
  id: string
  type: "incoming_sos" | "network_emergency" | "system_alert"
  title: string
  message: string
  severity: "critical" | "high" | "medium" | "low"
  timestamp: string
  read: boolean
  actionRequired?: boolean
}

// Mock storage
const emergencyContacts: EmergencyContact[] = [
  {
    id: "contact-1",
    name: "Emergency Services",
    relationship: "Emergency",
    phone: "911",
    priority: "high",
  },
  {
    id: "contact-2",
    name: "John Smith",
    relationship: "Family",
    phone: "+1-555-0123",
    meshId: "mesh-user-123",
    priority: "high",
  },
]

const emergencyMessages: EmergencyMessage[] = []
const emergencyAlerts: EmergencyAlert[] = []

export const emergencyService = {
  async sendEmergencyMessage(
    message: Omit<EmergencyMessage, "id" | "timestamp" | "status" | "hops">,
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      // Map frontend priorities to backend enum values
      const priorityMap: Record<string, string> = {
        "critical": "emergency",
        "high": "high", 
        "medium": "medium"
      }

      // Map frontend message types to backend enum values
      const messageTypeMap: Record<string, string> = {
        "sos": "sos",
        "medical": "sos", // medical emergencies are SOS type
        "fire": "sos",    // fire emergencies are SOS type  
        "police": "sos",  // police emergencies are SOS type
        "general": "text"
      }

      const backendPriority = priorityMap[message.priority] || "medium"
      const backendMessageType = messageTypeMap[message.type] || "text"

      // Format location for backend
      const backendLocation = message.location ? {
        lat: message.location.latitude,
        lng: message.location.longitude
      } : undefined

      const response = await apiCall<{ success: boolean; message: any }>('/api/emergency/send', {
        method: 'POST',
        body: JSON.stringify({
          fromPeer: message.senderId,
          content: message.message,
          priority: backendPriority,
          messageType: backendMessageType,
          location: backendLocation,
          toPeer: message.recipients[0] === "emergency-contacts" ? null : message.recipients[0] // null for broadcast
        })
      })

      if (response.success) {
        return { success: true, messageId: response.message.messageId }
      } else {
        return { success: false, error: "Failed to send emergency message" }
      }
    } catch (error) {
      console.error("Emergency message send failed:", error)
      return { success: false, error: "Failed to send emergency message" }
    }
  },

  async getEmergencyMessages(userId: string): Promise<EmergencyMessage[]> {
    try {
      const response = await apiCall<{ success: boolean; messages: any[] }>(`/api/emergency/peer/${userId}`)
      
      if (response.success) {
        // Map backend data to frontend format
        const backendToFrontendPriority: Record<string, EmergencyMessage["priority"]> = {
          "emergency": "critical",
          "high": "high",
          "medium": "medium",
          "low": "medium"
        }

        const backendToFrontendType: Record<string, EmergencyMessage["type"]> = {
          "sos": "sos",
          "text": "general",
          "location": "general",
          "resource-request": "general",
          "status": "general"
        }

        return response.messages.map(msg => ({
          id: msg.messageId,
          senderId: msg.fromPeer,
          senderName: msg.fromPeer,
          type: backendToFrontendType[msg.messageType] || "general",
          message: msg.content,
          location: msg.location ? {
            latitude: msg.location.lat,
            longitude: msg.location.lng,
            address: msg.location.address
          } : undefined,
          timestamp: msg.createdAt || msg.timestamp,
          status: msg.delivered ? "delivered" : "sent" as EmergencyMessage["status"],
          priority: backendToFrontendPriority[msg.priority] || "medium",
          recipients: msg.toPeer ? [msg.toPeer] : [],
          hops: msg.hops?.length || 0,
          batteryLevel: msg.batteryLevel
        }))
      }
      
      return []
    } catch (error) {
      console.error("Failed to fetch emergency messages:", error)
      return []
    }
  },

  async getEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
    return emergencyContacts
  },

  async addEmergencyContact(userId: string, contact: Omit<EmergencyContact, "id">): Promise<EmergencyContact> {
    const newContact: EmergencyContact = {
      ...contact,
      id: `contact-${Date.now()}`,
    }
    emergencyContacts.push(newContact)
    return newContact
  },

  async removeEmergencyContact(contactId: string): Promise<{ success: boolean }> {
    const index = emergencyContacts.findIndex((c) => c.id === contactId)
    if (index !== -1) {
      emergencyContacts.splice(index, 1)
      return { success: true }
    }
    return { success: false }
  },

  async getEmergencyAlerts(userId: string): Promise<EmergencyAlert[]> {
    return emergencyAlerts
  },

  async markAlertAsRead(alertId: string): Promise<{ success: boolean }> {
    const alert = emergencyAlerts.find((a) => a.id === alertId)
    if (alert) {
      alert.read = true
      return { success: true }
    }
    return { success: false }
  },

  async getCurrentLocation(): Promise<{ latitude: number; longitude: number; address?: string } | null> {
    return new Promise((resolve) => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              address: "Current Location", // In real app, would reverse geocode
            })
          },
          () => resolve(null),
        )
      } else {
        resolve(null)
      }
    })
  },
}
