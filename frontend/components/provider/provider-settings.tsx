"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { providerService } from "@/lib/provider"
import { authService } from "@/lib/auth"
import { Settings, Wifi, Users, Clock, Shield, Zap } from "lucide-react"

type ProviderSettingsType = {
  maxBandwidthShare: string
  qualityOfService: string
  maxConcurrentUsers: number
  pricePerHour: number
  autoAcceptConnections: boolean
  operatingHours: {
    start: string
    end: string
  }
  emergencyPriority: boolean
}

export function ProviderSettings() {
  const [settings, setSettings] = useState<ProviderSettingsType | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  const user = authService.getCurrentUserSync()

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    if (!user) return

    try {
      const providerSettings = await providerService.getProviderSettings(user.id)
      setSettings(providerSettings)
    } catch (error) {
      console.error("Failed to load provider settings:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSaveSettings = async () => {
    if (!user || !settings) return

    setIsSaving(true)
    try {
      await providerService.updateProviderSettings(user.id, settings)
      // Show success message
    } catch (error) {
      console.error("Failed to save settings:", error)
    } finally {
      setIsSaving(false)
    }
  }

  const updateSetting = <K extends keyof ProviderSettingsType>(key: K, value: ProviderSettingsType[K]) => {
    if (!settings) return
    setSettings({ ...settings, [key]: value })
  }

  if (isLoading || !settings) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/4"></div>
            <div className="h-10 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded w-1/4"></div>
            <div className="h-10 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary" />
          Provider Settings
        </CardTitle>
        <CardDescription>Configure your internet sharing preferences</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Bandwidth Settings */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Wifi className="w-5 h-5" />
            Bandwidth Configuration
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxBandwidth">Maximum Bandwidth to Share</Label>
              <Select
                value={settings.maxBandwidthShare}
                onValueChange={(value) => updateSetting("maxBandwidthShare", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="25 Mbps">25 Mbps</SelectItem>
                  <SelectItem value="50 Mbps">50 Mbps</SelectItem>
                  <SelectItem value="100 Mbps">100 Mbps</SelectItem>
                  <SelectItem value="200 Mbps">200 Mbps</SelectItem>
                  <SelectItem value="500 Mbps">500 Mbps</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="qos">Quality of Service</Label>
              <Select
                value={settings.qualityOfService}
                onValueChange={(value: ProviderSettingsType["qualityOfService"]) =>
                  updateSetting("qualityOfService", value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="low">Low Priority</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* User Management */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Users className="w-5 h-5" />
            User Management
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxUsers">Maximum Concurrent Users</Label>
              <Select
                value={settings.maxConcurrentUsers.toString()}
                onValueChange={(value) => updateSetting("maxConcurrentUsers", Number.parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 user</SelectItem>
                  <SelectItem value="3">3 users</SelectItem>
                  <SelectItem value="5">5 users</SelectItem>
                  <SelectItem value="10">10 users</SelectItem>
                  <SelectItem value="20">20 users</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pricePerHour">Price per Hour (Tokens)</Label>
              <Input
                id="pricePerHour"
                type="number"
                min="1"
                max="50"
                value={settings.pricePerHour}
                onChange={(e) => updateSetting("pricePerHour", Number.parseInt(e.target.value))}
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="autoAccept">Auto-accept Connections</Label>
              <p className="text-sm text-muted-foreground">
                Automatically accept connection requests without manual approval
              </p>
            </div>
            <Switch
              id="autoAccept"
              checked={settings.autoAcceptConnections}
              onCheckedChange={(checked) => updateSetting("autoAcceptConnections", checked)}
            />
          </div>
        </div>

        {/* Operating Hours */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Operating Hours
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time</Label>
              <Input
                id="startTime"
                type="time"
                value={settings.operatingHours.start}
                onChange={(e) =>
                  updateSetting("operatingHours", {
                    ...settings.operatingHours,
                    start: e.target.value,
                  })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">End Time</Label>
              <Input
                id="endTime"
                type="time"
                value={settings.operatingHours.end}
                onChange={(e) =>
                  updateSetting("operatingHours", {
                    ...settings.operatingHours,
                    end: e.target.value,
                  })
                }
              />
            </div>
          </div>
        </div>

        {/* Emergency Settings */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Emergency Settings
          </h3>
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="emergencyPriority">Emergency Priority</Label>
              <p className="text-sm text-muted-foreground">
                Give priority to emergency SOS messages through your network
              </p>
            </div>
            <Switch
              id="emergencyPriority"
              checked={settings.emergencyPriority}
              onCheckedChange={(checked) => updateSetting("emergencyPriority", checked)}
            />
          </div>
        </div>

        <Button
          onClick={handleSaveSettings}
          disabled={isSaving}
          className="w-full mesh-gradient hover:opacity-90 transition-opacity"
        >
          {isSaving ? (
            <>
              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
              Saving Settings...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 mr-2" />
              Save Settings
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
