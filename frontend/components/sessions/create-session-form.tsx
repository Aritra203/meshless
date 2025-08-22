"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { sessionService } from "@/lib/sessions"
import { authService } from "@/lib/auth"
import { Wifi, Clock, Users, DollarSign } from "lucide-react"

interface CreateSessionFormProps {
  onSessionCreated?: () => void
}

export function CreateSessionForm({ onSessionCreated }: CreateSessionFormProps) {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [maxBandwidth, setMaxBandwidth] = useState("")
  const [duration, setDuration] = useState("2")
  const [maxUsers, setMaxUsers] = useState("3")
  const [pricePerHour, setPricePerHour] = useState("5")
  const [location, setLocation] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const user = authService.getCurrentUserSync()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setIsLoading(true)
    setError("")

    try {
      await sessionService.createSession({
        providerId: user.id,
        providerName: user.name,
        title,
        description,
        maxBandwidth,
        availableBandwidth: maxBandwidth,
        pricePerHour: Number.parseInt(pricePerHour),
        duration: Number.parseInt(duration),
        maxUsers: Number.parseInt(maxUsers),
        currentUsers: 0,
        status: "active",
        location,
        signalStrength: 85 + Math.floor(Math.random() * 15),
      })

      // Reset form
      setTitle("")
      setDescription("")
      setMaxBandwidth("")
      setDuration("2")
      setMaxUsers("3")
      setPricePerHour("5")
      setLocation("")

      onSessionCreated?.()
    } catch (err) {
      setError("Failed to create session")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="network-glow">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wifi className="w-5 h-5 text-primary" />
          Create Sharing Session
        </CardTitle>
        <CardDescription>Share your internet connection and earn tokens</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Session Title</Label>
              <Input
                id="title"
                placeholder="e.g., High-Speed Fiber Share"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                placeholder="e.g., Downtown District"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe your internet connection and any special notes"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bandwidth" className="flex items-center gap-1">
                <Wifi className="w-4 h-4" />
                Max Bandwidth
              </Label>
              <Select value={maxBandwidth} onValueChange={setMaxBandwidth}>
                <SelectTrigger>
                  <SelectValue placeholder="Select bandwidth" />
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
              <Label htmlFor="duration" className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                Duration (hours)
              </Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 hour</SelectItem>
                  <SelectItem value="2">2 hours</SelectItem>
                  <SelectItem value="4">4 hours</SelectItem>
                  <SelectItem value="8">8 hours</SelectItem>
                  <SelectItem value="24">24 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxUsers" className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                Max Users
              </Label>
              <Select value={maxUsers} onValueChange={setMaxUsers}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 user</SelectItem>
                  <SelectItem value="3">3 users</SelectItem>
                  <SelectItem value="5">5 users</SelectItem>
                  <SelectItem value="10">10 users</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price" className="flex items-center gap-1">
                <DollarSign className="w-4 h-4" />
                Price (tokens/hour)
              </Label>
              <Input
                id="price"
                type="number"
                min="1"
                max="50"
                value={pricePerHour}
                onChange={(e) => setPricePerHour(e.target.value)}
                required
              />
            </div>
          </div>

          {error && <div className="text-destructive text-sm">{error}</div>}

          <Button
            type="submit"
            className="w-full mesh-gradient hover:opacity-90 transition-opacity"
            disabled={isLoading}
          >
            {isLoading ? "Creating Session..." : "Create Session"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
