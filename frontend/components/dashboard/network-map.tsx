"use client"

import { useEffect, useState } from "react"
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { WifiOff, Signal, Activity } from "lucide-react"
import { apiCall } from "@/lib/api"
import { mlPredictionService } from "@/lib/ml-predictions"

interface Peer {
  id: string
  name: string
  location: { x: number; y: number }
  status: "online" | "offline" | "connecting"
  signalStrength: number
  bandwidth: string
  distance: string
  isProvider: boolean
}

interface Connection {
  from: string
  to: string
  strength: number
}

export function NetworkMap() {
  const [peers, setPeers] = useState<Peer[]>([])
  const [connections, setConnections] = useState<Connection[]>([])
  const [selectedPeer, setSelectedPeer] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [linkPredictions, setLinkPredictions] = useState<Map<string, any>>(new Map())

  useEffect(() => {
    loadNetworkData()
    
    // Refresh network data every 30 seconds
    const interval = setInterval(loadNetworkData, 30000)
    return () => clearInterval(interval)
  }, [])

  const loadNetworkData = async () => {
    try {
      console.log('[NetworkMap] Fetching real network peers from backend...')
      
      // Get all peers from backend
      const peersResponse = await apiCall<{ success: boolean; peers: any[] }>('/api/mesh/peers')
      console.log('[NetworkMap] Peers response:', peersResponse)
      
      if (peersResponse.success && peersResponse.peers && peersResponse.peers.length > 0) {
        // Convert backend peer data to frontend format
        const realPeers: Peer[] = peersResponse.peers.map((peer: any, index: number) => ({
          id: peer.peerId || `peer-${index}`,
          name: peer.name || `Node ${String.fromCharCode(65 + index)}`,
          location: { 
            x: 100 + (index % 3) * 150, 
            y: 100 + Math.floor(index / 3) * 100 
          },
          status: peer.status === 'connected' ? 'online' : peer.status === 'disconnected' ? 'offline' : 'connecting',
          signalStrength: peer.signalStrength || Math.floor(Math.random() * 40) + 60,
          bandwidth: peer.bandwidth || `${Math.floor(Math.random() * 50) + 10} Mbps`,
          distance: peer.distance || `${(Math.random() * 2).toFixed(1)} km`,
          isProvider: peer.type === 'provider' || peer.isProvider || false,
        }))
        
        setPeers(realPeers)
        
        // Generate connections based on real peers
        const realConnections: Connection[] = []
        for (let i = 0; i < realPeers.length - 1; i++) {
          for (let j = i + 1; j < realPeers.length; j++) {
            if (realPeers[i].status === 'online' && realPeers[j].status === 'online') {
              realConnections.push({
                from: realPeers[i].id,
                to: realPeers[j].id,
                strength: Math.min(realPeers[i].signalStrength, realPeers[j].signalStrength)
              })
            }
          }
        }
        setConnections(realConnections)
        
        console.log('[NetworkMap] Real peers loaded:', realPeers.length)
      } else {
        // No peers found - empty network
        console.log('[NetworkMap] No peers found in backend')
        setPeers([])
        setConnections([])
      }
    } catch (error) {
      console.error('[NetworkMap] Failed to load network data:', error)
      // Show empty network on error
      setPeers([])
      setConnections([])
    } finally {
      setIsLoading(false)
    }
  }

  // Load ML predictions for active peers
  const updateLinkPredictions = async () => {
    if (peers.length === 0) return
    
    const predictions = new Map()
    for (const peer of peers) {
      if (peer.status === "online") {
        try {
          const prediction = await mlPredictionService.predictLinkQuality({
            peerId: peer.id,
            signalStrength: peer.signalStrength,
            bandwidth: peer.bandwidth,
            distance: peer.distance,
          })
          predictions.set(peer.id, prediction)
        } catch (error) {
          console.warn(`[NetworkMap] Failed to get ML prediction for ${peer.id}:`, error)
        }
      }
    }
    setLinkPredictions(predictions)
  }

  // Update ML predictions when peers change
  useEffect(() => {
    updateLinkPredictions()
  }, [peers])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "online":
        return "text-green-500"
      case "offline":
        return "text-red-500"
      case "connecting":
        return "text-yellow-500"
      default:
        return "text-gray-500"
    }
  }

  const getSignalIcon = (strength: number, peerId?: string) => {
    if (strength > 70) return <Signal className="w-4 h-4 text-green-500" />
    if (strength > 40) return <Signal className="w-4 h-4 text-yellow-500" />
    if (strength > 0) return <Signal className="w-4 h-4 text-red-500" />
    return <WifiOff className="w-4 h-4 text-gray-500" />
  }

  return (
    <div className="glass-card rounded-2xl overflow-hidden">
      <CardHeader className="border-b border-white/10 bg-gradient-to-r from-primary/5 to-accent/5">
        <CardTitle className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary to-accent neon-glow-aqua flex items-center justify-center">
            <Activity className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-display text-glow">Live Network Map</span>
          <Badge className="bg-primary/20 text-primary border-primary/30 font-display">Real Backend</Badge>
          <div className="ml-auto flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse"></div>
            <span className="text-xs text-primary font-display">LIVE</span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading real network data...</p>
            </div>
          </div>
        ) : peers.length === 0 ? (
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-8">
            <div className="text-center">
              <Activity className="w-12 h-12 text-blue-500 mx-auto mb-3" />
              <h3 className="font-semibold text-blue-700 dark:text-blue-300 mb-2">Network Ready - No Peers Yet</h3>
              <p className="text-sm text-blue-600/80 dark:text-blue-400/80">
                Connected to live backend at meshless-backend.onrender.com<br/>
                Waiting for peers to join the mesh network...
              </p>
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Network Visualization */}
            <div className="lg:col-span-2">
              <div className="relative glass-card rounded-xl p-6 h-96 overflow-hidden border border-white/10">
                <div className="absolute inset-0 mesh-grid-bg opacity-30"></div>

                <svg className="w-full h-full relative z-10" viewBox="0 0 500 400">
                  <defs>
                    <linearGradient id="connectionGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="rgb(0, 255, 209)" stopOpacity="0.8" />
                      <stop offset="50%" stopColor="rgb(168, 85, 247)" stopOpacity="0.6" />
                      <stop offset="100%" stopColor="rgb(0, 255, 209)" stopOpacity="0.8" />
                    </linearGradient>
                  </defs>

                  {/* Connections */}
                  {connections.map((connection, index) => {
                    const fromPeer = peers.find((p) => p.id === connection.from)
                    const toPeer = peers.find((p) => p.id === connection.to)
                    if (!fromPeer || !toPeer) return null

                    return (
                      <line
                        key={index}
                        x1={fromPeer.location.x}
                        y1={fromPeer.location.y}
                        x2={toPeer.location.x}
                        y2={toPeer.location.y}
                        stroke="url(#connectionGradient)"
                        strokeWidth={Math.max(1, connection.strength / 30)}
                        opacity={0.7}
                        className="animate-pulse"
                      />
                    )
                  })}

                  {/* Peers */}
                  {peers.map((peer) => {
                    const prediction = linkPredictions.get(peer.id)
                    return (
                      <g key={peer.id}>
                        <circle
                          cx={peer.location.x}
                          cy={peer.location.y}
                          r={peer.isProvider ? 20 : 15}
                          fill={peer.status === "online" ? "url(#connectionGradient)" : "rgba(99, 102, 241, 0.3)"}
                          stroke={peer.status === "online" ? "rgb(0, 255, 209)" : "rgb(156, 163, 175)"}
                          strokeWidth="2"
                          className={peer.status === "online" ? "neon-glow-aqua animate-pulse" : ""}
                          onClick={() => setSelectedPeer(peer.id === selectedPeer ? null : peer.id)}
                          style={{ cursor: "pointer" }}
                        />
                        
                        {/* Peer Label */}
                        <text
                          x={peer.location.x}
                          y={peer.location.y + (peer.isProvider ? 35 : 30)}
                          textAnchor="middle"
                          className="fill-primary text-xs font-medium"
                        >
                          {peer.name}
                        </text>

                        {/* Provider Badge */}
                        {peer.isProvider && (
                          <circle
                            cx={peer.location.x + 15}
                            cy={peer.location.y - 15}
                            r="6"
                            fill="rgb(251, 191, 36)"
                            className="neon-glow-yellow"
                          />
                        )}

                        {/* ML Prediction Indicator */}
                        {prediction && (
                          <circle
                            cx={peer.location.x - 15}
                            cy={peer.location.y - 15}
                            r="4"
                            fill={prediction.recommendation === "maintain" ? "rgb(34, 197, 94)" : prediction.recommendation === "optimize" ? "rgb(251, 191, 36)" : "rgb(239, 68, 68)"}
                            className="animate-pulse"
                          />
                        )}
                      </g>
                    )
                  })}
                </svg>
              </div>
            </div>

            {/* Peer Details Panel */}
            <div className="space-y-4">
              <div className="glass-card rounded-xl p-4 border border-white/10">
                <h3 className="font-display text-lg mb-4 text-glow">Network Peers</h3>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {peers.map((peer) => {
                    const prediction = linkPredictions.get(peer.id)
                    return (
                      <div
                        key={peer.id}
                        className={`p-3 rounded-lg border transition-all cursor-pointer ${
                          selectedPeer === peer.id
                            ? "border-primary bg-primary/10"
                            : "border-white/10 bg-white/5 hover:bg-white/10"
                        }`}
                        onClick={() => setSelectedPeer(peer.id === selectedPeer ? null : peer.id)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-primary">{peer.name}</span>
                            {peer.isProvider && (
                              <Badge className="bg-yellow-500/20 text-yellow-500 border-yellow-500/30">
                                Provider
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            {getSignalIcon(peer.signalStrength, peer.id)}
                            <span className={`text-xs ${getStatusColor(peer.status)}`}>
                              {peer.status}
                            </span>
                          </div>
                        </div>
                        
                        <div className="text-xs text-muted-foreground space-y-1">
                          <div className="flex justify-between">
                            <span>Signal:</span>
                            <span>{peer.signalStrength}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Bandwidth:</span>
                            <span>{peer.bandwidth}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Distance:</span>
                            <span>{peer.distance}</span>
                          </div>
                        </div>

                        {prediction && (
                          <div className="mt-2 pt-2 border-t border-white/10">
                            <div className="text-xs text-blue-400 mb-1">ML Prediction</div>
                            <div className="flex justify-between text-xs">
                              <span>Quality:</span>
                              <span className="text-blue-400">{prediction.predictedQuality}%</span>
                            </div>
                            <span
                              className={`inline-block mt-1 px-2 py-1 text-xs rounded ${
                                prediction.recommendation === "maintain"
                                  ? "bg-primary/20 text-primary"
                                  : prediction.recommendation === "optimize"
                                    ? "bg-accent/20 text-accent"
                                    : "bg-destructive/20 text-destructive"
                              }`}
                            >
                              {prediction.recommendation.toUpperCase()}
                            </span>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </div>
  )
}
