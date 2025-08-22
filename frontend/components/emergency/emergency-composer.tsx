"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { emergencyService, type EmergencyMessage } from "@/lib/emergency"
import { authService } from "@/lib/auth"
import { AlertTriangle, MapPin, Send } from "lucide-react"

interface EmergencyComposerProps {
  onMessageSent?: () => void
}

export function EmergencyComposer({ onMessageSent }: EmergencyComposerProps) {
  const [type, setType] = useState<EmergencyMessage["type"]>("general")
  const [message, setMessage] = useState("")
  const [includeLocation, setIncludeLocation] = useState(true)
  const [priority, setPriority] = useState<EmergencyMessage["priority"]>("high")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const user = authService.getCurrentUserSync()

  const emergencyTypes = [
    { value: "sos", label: "SOS - General Emergency", icon: "🆘" },
    { value: "medical", label: "Medical Emergency", icon: "🏥" },
    { value: "fire", label: "Fire Emergency", icon: "🔥" },
    { value: "police", label: "Police Emergency", icon: "🚔" },
    { value: "general", label: "General Alert", icon: "⚠️" },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !message.trim()) return

    setIsLoading(true)
    setError("")

    try {
      const location = includeLocation ? await emergencyService.getCurrentLocation() : undefined
      const batteryLevel = (navigator as any).getBattery
        ? await (navigator as any).getBattery().then((battery: any) => Math.round(battery.level * 100))
        : undefined

      const result = await emergencyService.sendEmergencyMessage({
        senderId: user.id,
        senderName: user.name,
        type,
        message: message.trim(),
        location: location || undefined,
        priority,
        recipients: ["emergency-contacts"],
        batteryLevel,
      })

      if (result.success) {
        setMessage("")
        setType("general")
        setPriority("high")
        onMessageSent?.()
      } else {
        setError(result.error || "Failed to send message")
      }
    } catch (err) {
      setError("An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="border-orange-500/50 bg-orange-500/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-orange-500">
          <AlertTriangle className="w-5 h-5" />
          Send Emergency Message
        </CardTitle>
        <CardDescription>Send a custom emergency message through the mesh network</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Emergency Type</Label>
              <Select value={type} onValueChange={(value: EmergencyMessage["type"]) => setType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {emergencyTypes.map((emergencyType) => (
                    <SelectItem key={emergencyType.value} value={emergencyType.value}>
                      {emergencyType.icon} {emergencyType.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="priority">Priority Level</Label>
              <Select value={priority} onValueChange={(value: EmergencyMessage["priority"]) => setPriority(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">🔴 Critical</SelectItem>
                  <SelectItem value="high">🟠 High</SelectItem>
                  <SelectItem value="medium">🟡 Medium</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">Emergency Message</Label>
            <Textarea
              id="message"
              placeholder="Describe your emergency situation in detail..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={4}
              className="resize-none"
            />
            <div className="text-xs text-muted-foreground text-right">{message.length}/500 characters</div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="location"
              checked={includeLocation}
              onCheckedChange={(checked) => setIncludeLocation(checked as boolean)}
            />
            <Label htmlFor="location" className="flex items-center gap-2 text-sm">
              <MapPin className="w-4 h-4" />
              Include my current location
            </Label>
          </div>

          {error && <div className="text-destructive text-sm">{error}</div>}

          <Button
            type="submit"
            className="w-full bg-orange-500 hover:bg-orange-600 text-white"
            disabled={isLoading || !message.trim()}
          >
            {isLoading ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                Sending Emergency Message...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send Emergency Message
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
