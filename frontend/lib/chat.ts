import { apiCall } from "./api"
import { io, Socket } from "socket.io-client"

export interface ChatMessage {
  id: string
  room: string
  fromUser: string
  fromUserName: string
  content: string
  timestamp: string
  type: "text" | "system" | "emergency"
  metadata?: {
    location?: { lat: number; lng: number }
    priority?: "low" | "medium" | "high" | "critical"
  }
}

export interface ChatRoom {
  id: string
  name: string
  type: "session" | "emergency" | "community" | "direct"
  participants: string[]
  lastMessage?: ChatMessage
  unreadCount: number
  createdAt: string
}

export interface DirectMessage {
  id: string
  participants: string[]
  lastMessage?: ChatMessage
  unreadCount: number
  createdAt: string
}

class ChatService {
  private socket: Socket | null = null
  private currentUserId: string | null = null
  private messageListeners: Map<string, (message: ChatMessage) => void> = new Map()
  private historyListeners: Map<string, (messages: ChatMessage[]) => void> = new Map()

  connect(): void {
    if (typeof window === 'undefined') return
    
    const token = localStorage.getItem('token')
    if (!token) return

    if (this.socket) {
      this.socket.disconnect()
    }

    this.socket = io(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'https://meshless-backend.onrender.com'}/chat`, {
      transports: ['websocket'],
      forceNew: true,
      auth: {
        token
      }
    })

    this.socket.on('connect', () => {
      console.log('✅ Chat socket connected')
    })

    this.socket.on('disconnect', () => {
      console.log('❌ Chat socket disconnected')
    })

    this.socket.on('message', (message: ChatMessage) => {
      // Broadcast to all room listeners
      this.messageListeners.forEach((listener, room) => {
        if (message.room === room) {
          listener(message)
        }
      })
    })

    this.socket.on('history', (messages: ChatMessage[]) => {
      // Broadcast history to room listeners
      this.historyListeners.forEach((listener, room) => {
        listener(messages)
      })
    })
  }

  async initialize(userId: string): Promise<boolean> {
    try {
      this.currentUserId = userId
      this.connect()
      return true
    } catch (error) {
      console.error('Failed to initialize chat service:', error)
      return false
    }
  }

  async joinRoom(roomId: string): Promise<ChatMessage[]> {
    if (!this.socket || !this.currentUserId) {
      throw new Error('Chat service not initialized')
    }

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Join room timeout'))
      }, 5000)

      this.socket!.emit('join', {
        room: roomId,
        userId: this.currentUserId
      })

      // Listen for history
      const handleHistory = (messages: ChatMessage[]) => {
        clearTimeout(timeout)
        this.socket!.off('history', handleHistory)
        resolve(messages)
      }

      this.socket!.on('history', handleHistory)
    })
  }

  async sendMessage(roomId: string, content: string, type: "text" | "emergency" = "text", metadata?: any): Promise<boolean> {
    if (!this.socket || !this.currentUserId) {
      throw new Error('Chat service not initialized')
    }

    try {
      this.socket.emit('message', {
        room: roomId,
        userId: this.currentUserId,
        content,
        type,
        metadata
      })

      return true
    } catch (error) {
      console.error('Failed to send message:', error)
      return false
    }
  }

  onMessage(roomId: string, callback: (message: ChatMessage) => void): void {
    this.messageListeners.set(roomId, callback)
  }

  offMessage(roomId: string): void {
    this.messageListeners.delete(roomId)
  }

  async getChatRooms(): Promise<ChatRoom[]> {
    try {
      const response = await apiCall<{ success: boolean; rooms: any[] }>('/api/chat/rooms')
      
      if (response.success && response.rooms) {
        return response.rooms.map(room => ({
          id: room.id,
          name: room.name,
          type: room.type || "session",
          participants: room.participants || [],
          lastMessage: room.lastMessage,
          unreadCount: room.unreadCount || 0,
          createdAt: room.createdAt
        }))
      }

      return []
    } catch (error) {
      console.error('Failed to fetch chat rooms:', error)
      return []
    }
  }

  async getDirectMessages(): Promise<DirectMessage[]> {
    try {
      const response = await apiCall<{ success: boolean; conversations: any[] }>('/api/chat/direct-messages')
      
      if (response.success && response.conversations) {
        return response.conversations.map(conv => ({
          id: conv.id,
          participants: conv.participants || [],
          lastMessage: conv.lastMessage,
          unreadCount: conv.unreadCount || 0,
          createdAt: conv.createdAt
        }))
      }

      return []
    } catch (error) {
      console.error('Failed to fetch direct messages:', error)
      return []
    }
  }

  async startDirectMessage(userId: string): Promise<{ success: boolean; roomId?: string }> {
    try {
      const response = await apiCall<{ success: boolean; roomId: string }>('/api/chat/start-dm', {
        method: 'POST',
        body: JSON.stringify({ targetUserId: userId })
      })

      return {
        success: response.success,
        roomId: response.roomId
      }
    } catch (error) {
      console.error('Failed to start direct message:', error)
      return { success: false }
    }
  }

  async markAsRead(roomId: string): Promise<boolean> {
    try {
      const response = await apiCall<{ success: boolean }>(`/api/chat/mark-read/${roomId}`, {
        method: 'POST'
      })

      return response.success
    } catch (error) {
      console.error('Failed to mark as read:', error)
      return false
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
    }
    this.messageListeners.clear()
    this.historyListeners.clear()
    this.currentUserId = null
  }
}

export const chatService = new ChatService()
