"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { consumerService, type FavoriteProvider } from "@/lib/consumer"
import { authService } from "@/lib/auth"
import { Star, Wifi, Shield, Clock, Heart, HeartOff } from "lucide-react"

export function FavoriteProviders() {
  const [providers, setProviders] = useState<FavoriteProvider[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const user = authService.getCurrentUserSync()

  useEffect(() => {
    loadFavoriteProviders()
  }, [])

  const loadFavoriteProviders = async () => {
    if (!user) return

    try {
      const favoriteProviders = await consumerService.getFavoriteProviders(user.id)
      setProviders(favoriteProviders)
    } catch (error) {
      console.error("Failed to load favorite providers:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRemoveFavorite = async (providerId: string) => {
    if (!user) return

    try {
      await consumerService.removeFavoriteProvider(user.id, providerId)
      loadFavoriteProviders()
    } catch (error) {
      console.error("Failed to remove favorite provider:", error)
    }
  }

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return "text-green-500"
    if (rating >= 4.0) return "text-yellow-500"
    return "text-orange-500"
  }

  const getReliabilityColor = (reliability: number) => {
    if (reliability >= 95) return "text-green-500"
    if (reliability >= 90) return "text-yellow-500"
    return "text-red-500"
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-muted-foreground">Loading favorite providers...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-red-500" />
          Favorite Providers
        </CardTitle>
      </CardHeader>
      <CardContent>
        {providers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No favorite providers yet. Add providers to your favorites for quick access!
          </div>
        ) : (
          <div className="space-y-4">
            {providers.map((provider) => (
              <div key={provider.id} className="p-4 rounded-lg border border-border bg-card/50">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{provider.name}</h3>
                      <div className="flex items-center gap-1">
                        <Star className={`w-4 h-4 ${getRatingColor(provider.averageRating)}`} />
                        <span className={`text-sm font-medium ${getRatingColor(provider.averageRating)}`}>
                          {provider.averageRating}
                        </span>
                      </div>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Last used: {provider.lastUsed} • {provider.totalSessions} sessions
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveFavorite(provider.id)}
                    className="text-red-500 hover:text-red-600 hover:bg-red-500/10"
                  >
                    <HeartOff className="w-4 h-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="text-center p-3 rounded-lg bg-background/50">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Wifi className="w-4 h-4 text-primary" />
                    </div>
                    <div className="font-semibold">{provider.averageSpeed}</div>
                    <div className="text-xs text-muted-foreground">Avg Speed</div>
                  </div>

                  <div className="text-center p-3 rounded-lg bg-background/50">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Shield className="w-4 h-4 text-primary" />
                    </div>
                    <div className={`font-semibold ${getReliabilityColor(provider.reliability)}`}>
                      {provider.reliability}%
                    </div>
                    <div className="text-xs text-muted-foreground">Reliability</div>
                  </div>

                  <div className="text-center p-3 rounded-lg bg-background/50">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Clock className="w-4 h-4 text-primary" />
                    </div>
                    <div className="font-semibold">{provider.totalSessions}</div>
                    <div className="text-xs text-muted-foreground">Sessions</div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">
                    Trusted Provider
                  </Badge>
                  <Button size="sm" className="mesh-gradient hover:opacity-90 transition-opacity">
                    Connect Now
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
