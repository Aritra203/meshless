"use client"

import { useEffect, useState } from "react"
import { chatService, ChatRoom as ChatServiceRoom, DirectMessage as ChatServiceDM } from "@/lib/chat"
import { SessionChat } from "./session-chat"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { MessageSquare, Users, AlertTriangle, Clock } from "lucide-react"

interface ChatRoom {
  id: string
  name: string
  type: 'session' | 'emergency' | 'direct' | 'community'
  participants: string[]
  lastMessage?: any
  unreadCount: number
  createdAt: string
}

interface DirectMessage {
  id: string
  participants: string[]
  participantNames?: string[]
  lastMessage?: any
  unreadCount: number
  createdAt: string
}

export function ChatInterface() {
  const [rooms, setRooms] = useState<ChatRoom[]>([])
  const [directMessages, setDirectMessages] = useState<DirectMessage[]>([])
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadChatData()
    
    // Connect to chat service
    chatService.connect()
    setIsConnected(true)

    return () => {
      chatService.disconnect()
    }
  }, [])

  const loadChatData = async () => {
    try {
      setLoading(true)
      
      // Load chat rooms using the chat service
      const rooms = await chatService.getChatRooms()
      setRooms(rooms)

      // Load direct messages using the chat service
      const conversations = await chatService.getDirectMessages()
      setDirectMessages(conversations)
    } catch (error) {
      console.error('Failed to load chat data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRoomSelect = (roomId: string) => {
    setSelectedRoom(roomId)
  }

  const getRoomIcon = (type: string) => {
    switch (type) {
      case 'session':
        return <Users className="w-4 h-4" />
      case 'emergency':
        return <AlertTriangle className="w-4 h-4 text-red-500" />
      case 'direct':
        return <MessageSquare className="w-4 h-4" />
      default:
        return <MessageSquare className="w-4 h-4" />
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  if (!isConnected) {
    return (
      <div className="flex items-center justify-center h-[600px] border border-border rounded-lg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Connecting to chat...</p>
        </div>
      </div>
    )
  }

  if (selectedRoom) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => setSelectedRoom(null)}
          >
            ← Back to Chat List
          </Button>
          <h3 className="text-lg font-semibold">
            {rooms.find(r => r.id === selectedRoom)?.name || 
             directMessages.find(dm => dm.id === selectedRoom)?.participantNames?.join(', ') ||
             'Chat Room'}
          </h3>
        </div>
        <SessionChat roomId={selectedRoom} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Chat & Communication</h2>
          <p className="text-muted-foreground">
            Connect with other users during sessions and emergencies
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
          <span className="text-sm text-muted-foreground">
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      <Tabs defaultValue="rooms" className="space-y-4">
        <TabsList>
          <TabsTrigger value="rooms">Chat Rooms</TabsTrigger>
          <TabsTrigger value="direct">Direct Messages</TabsTrigger>
          <TabsTrigger value="emergency">Emergency Chat</TabsTrigger>
        </TabsList>

        <TabsContent value="rooms" className="space-y-4">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-4">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : rooms.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Active Chat Rooms</h3>
                <p className="text-muted-foreground mb-4">
                  Chat rooms are created when you join or create sessions
                </p>
                <Button variant="outline" onClick={loadChatData}>
                  Refresh
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {rooms.map((room) => (
                <Card
                  key={room.id}
                  className="cursor-pointer hover:bg-accent/50 transition-colors"
                  onClick={() => handleRoomSelect(room.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {getRoomIcon(room.type)}
                        <div>
                          <h4 className="font-medium">{room.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {room.participants.length} participant{room.participants.length !== 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {room.unreadCount > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {room.unreadCount}
                          </Badge>
                        )}
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {formatTime(room.createdAt)}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="direct" className="space-y-4">
          {directMessages.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Direct Messages</h3>
                <p className="text-muted-foreground">
                  Start a conversation with other users during sessions
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {directMessages.map((dm) => (
                <Card
                  key={dm.id}
                  className="cursor-pointer hover:bg-accent/50 transition-colors"
                  onClick={() => handleRoomSelect(dm.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <MessageSquare className="w-4 h-4" />
                        <div>
                          <h4 className="font-medium">{dm.participantNames?.join(', ') || 'Chat'}</h4>
                          <p className="text-sm text-muted-foreground">
                            {dm.lastMessage?.content || 'No messages yet'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {dm.unreadCount > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {dm.unreadCount}
                          </Badge>
                        )}
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {formatTime(dm.createdAt)}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="emergency" className="space-y-4">
          <Card
            className="cursor-pointer hover:bg-accent/50 transition-colors border-red-200"
            onClick={() => handleRoomSelect('emergency-global')}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <div>
                  <h4 className="font-medium text-red-700">Emergency Alerts & Communication</h4>
                  <p className="text-sm text-muted-foreground">
                    Global emergency communication channel for urgent situations
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
