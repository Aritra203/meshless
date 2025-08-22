"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { emergencyService } from "@/lib/emergency"
import { authService } from "@/lib/auth"
import { AlertTriangle, Phone, MapPin } from "lucide-react"
import { mlPredictionService } from "@/lib/ml-predictions"

interface SOSButtonProps {
  onEmergencySent?: () => void
}

export function SOSButton({ onEmergencySent }: SOSButtonProps) {
  const [isPressed, setIsPressed] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [isSending, setIsSending] = useState(false)

  const user = authService.getCurrentUserSync()

  const handleSOSPress = () => {
    if (isPressed || isSending) return

    setIsPressed(true)
    setCountdown(5)

    const countdownInterval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownInterval)
          sendEmergencyMessage()
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  const handleCancel = () => {
    setIsPressed(false)
    setCountdown(0)
  }

  const sendEmergencyMessage = async () => {
    if (!user) return

    setIsSending(true)

    try {
      const location = await emergencyService.getCurrentLocation()
      const batteryLevel = (navigator as any).getBattery
        ? await (navigator as any).getBattery().then((battery: any) => Math.round(battery.level * 100))
        : undefined

      const sosOptimization = await mlPredictionService.optimizeSOSRouting({
        messageId: `sos-${Date.now()}`,
        senderLocation: location ? { lat: location.latitude, lng: location.longitude } : { lat: 0, lng: 0 },
        availableNodes: ["node-1", "node-2", "node-3", "node-4"], // Would be populated with real node data
        networkTopology: [],
        emergencyType: "critical",
      })

      console.log("[v0] ML SOS routing optimization:", sosOptimization)

      await emergencyService.sendEmergencyMessage({
        senderId: user.id,
        senderName: user.name,
        type: "sos",
        message:
          "EMERGENCY: I need immediate assistance. This is an automated SOS message sent through the mesh network.",
        location: location || undefined,
        priority: "critical",
        recipients: ["emergency-services", "emergency-contacts"],
        batteryLevel,
      })

      onEmergencySent?.()
    } catch (error) {
      console.error("Failed to send emergency message:", error)
    } finally {
      setIsSending(false)
      setIsPressed(false)
    }
  }

  return (
    <Card className="border-red-500/50 bg-red-500/5">
      <CardContent className="p-6 text-center">
        <div className="space-y-4">
          <div className="flex items-center justify-center">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-red-500">Emergency SOS</h3>
            <p className="text-sm text-muted-foreground">
              Press and hold to send emergency message through mesh network
            </p>
          </div>

          {isPressed ? (
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-red-500 mb-2">{countdown}</div>
                <p className="text-sm text-muted-foreground">Sending emergency message in...</p>
              </div>
              <Button
                variant="outline"
                onClick={handleCancel}
                className="w-full border-red-500 text-red-500 hover:bg-red-500/10 bg-transparent"
              >
                Cancel
              </Button>
            </div>
          ) : isSending ? (
            <div className="space-y-4">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full mx-auto mb-2"></div>
                <p className="text-sm text-muted-foreground">Sending emergency message...</p>
              </div>
            </div>
          ) : (
            <Button
              onMouseDown={handleSOSPress}
              onTouchStart={handleSOSPress}
              className="w-full h-16 bg-red-500 hover:bg-red-600 text-white text-lg font-semibold"
            >
              <Phone className="w-6 h-6 mr-2" />
              EMERGENCY SOS
            </Button>
          )}

          <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              <span>Location will be shared</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
