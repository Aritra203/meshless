"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { chatService, type ChatMessage } from "@/lib/chat"
import { authService } from "@/lib/auth"
import { Send, MessageCircle, Users } from "lucide-react"

interface SessionChatProps {
  roomId: string
  sessionTitle?: string
  participants?: string[]
}

export function SessionChat({ roomId, sessionTitle, participants }: SessionChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const user = authService.getCurrentUserSync()

  useEffect(() => {
    if (!user) return

    const initializeChat = async () => {
      try {
        const connected = await chatService.initialize(user.id)
        setIsConnected(connected)

        if (connected) {
          const history = await chatService.joinRoom(roomId)
          setMessages(history)

          // Listen for new messages
          chatService.onMessage(roomId, (message) => {
            setMessages(prev => [...prev, message])
          })
        }
      } catch (error) {
        console.error("Failed to initialize chat:", error)
      } finally {
        setIsLoading(false)
      }
    }

    initializeChat()

    return () => {
      chatService.offMessage(roomId)
    }
  }, [roomId, user])

  useEffect(() => {
    // Auto-scroll to bottom when new messages arrive
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight
    }
  }, [messages])

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !isConnected || !user) return

    try {
      const success = await chatService.sendMessage(roomId, newMessage.trim())
      if (success) {
        setNewMessage("")
      }
    } catch (error) {
      console.error("Failed to send message:", error)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-muted-foreground">Loading chat...</div>
        </CardContent>
      </Card>
    )
  }

  if (!isConnected) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-muted-foreground">Unable to connect to chat</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="flex flex-col h-96">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <MessageCircle className="w-4 h-4" />
          Session Chat: {sessionTitle}
          <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="w-3 h-3" />
            {participants?.length || 0}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col flex-1 p-3 pt-0">
        <ScrollArea className="flex-1 mb-3" ref={scrollAreaRef}>
          <div className="space-y-2">
            {messages.length === 0 ? (
              <div className="text-center text-muted-foreground text-sm py-4">
                No messages yet. Start the conversation!
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.fromUser === user?.id ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[70%] rounded-lg px-3 py-2 text-sm ${
                      message.fromUser === user?.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    {message.fromUser !== user?.id && (
                      <div className="text-xs font-medium mb-1 opacity-70">
                        {message.fromUserName || message.fromUser}
                      </div>
                    )}
                    <div className="break-words">{message.content}</div>
                    <div
                      className={`text-xs mt-1 opacity-70 ${
                        message.fromUser === user?.id ? "text-right" : "text-left"
                      }`}
                    >
                      {formatTime(message.timestamp)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </ScrollArea>
        <div className="flex gap-2">
          <Input
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1"
          />
          <Button 
            onClick={handleSendMessage} 
            size="sm"
            disabled={!newMessage.trim()}
            className="px-3"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
