"use client"

import { useEffect, useState } from "react"

interface ActivityItem {
  id: string
  type: "connection" | "disconnection" | "token_earned" | "peer_joined" | "wallet_connected" | "tokens_staked"
  message: string
  timestamp: string
  details?: string
}

export function RecentActivity() {
  const [activities, setActivities] = useState<ActivityItem[]>([])

  useEffect(() => {
    const initialActivities: ActivityItem[] = [
      {
        id: "1",
        type: "wallet_connected",
        message: "Wallet connected successfully",
        timestamp: "1 minute ago",
        details: "MetaMask wallet linked",
      },
      {
        id: "2",
        type: "connection",
        message: "Connected to Node Alpha",
        timestamp: "2 minutes ago",
        details: "Signal strength: 85%",
      },
      {
        id: "3",
        type: "token_earned",
        message: "Earned 15 MESH tokens",
        timestamp: "5 minutes ago",
        details: "From bandwidth sharing",
      },
      {
        id: "4",
        type: "peer_joined",
        message: "New peer joined your session",
        timestamp: "8 minutes ago",
        details: "Consumer from downtown area",
      },
      {
        id: "5",
        type: "tokens_staked",
        message: "Staked 100 MESH tokens",
        timestamp: "15 minutes ago",
        details: "12% APY governance staking",
      },
    ]

    setActivities(initialActivities)

    // Simulate real-time updates
    const interval = setInterval(() => {
      const newActivity: ActivityItem = {
        id: Date.now().toString(),
        type: Math.random() > 0.5 ? "connection" : "token_earned",
        message: Math.random() > 0.5 ? "Connected to new peer" : "Earned tokens from sharing",
        timestamp: "Just now",
        details: Math.random() > 0.5 ? "Signal: 92%" : "5 MESH tokens",
      }

      setActivities((prev) => [newActivity, ...prev.slice(0, 9)])
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  const getActivityIcon = (type: ActivityItem["type"]) => {
    switch (type) {
      case "connection":
        return "🔗"
      case "disconnection":
        return "❌"
      case "token_earned":
        return "💰"
      case "peer_joined":
        return "👥"
      case "wallet_connected":
        return "🔐"
      case "tokens_staked":
        return "📈"
      default:
        return "📡"
    }
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
      <div className="space-y-3">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="flex items-start gap-3 p-3 rounded-lg bg-card border border-border hover:bg-accent/50 transition-colors"
          >
            <div className="text-xl">{getActivityIcon(activity.type)}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">{activity.message}</p>
              {activity.details && <p className="text-xs text-muted-foreground mt-1">{activity.details}</p>}
              <p className="text-xs text-muted-foreground mt-1">{activity.timestamp}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
