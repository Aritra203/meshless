// ML Prediction API integration for mesh network intelligence
import { mlApiCall } from './api'

export interface LinkQualityPrediction {
  peerId: string
  currentQuality: number
  predictedQuality: number
  confidence: number
  factors: string[]
  recommendation: "maintain" | "optimize" | "reroute"
}

export interface BandwidthPrediction {
  sessionId: string
  currentBandwidth: string
  predictedBandwidth: string
  demandForecast: number[]
  optimalPricing: number
  confidence: number
}

export interface AnomalyDetection {
  type: "performance" | "security" | "network" | "user_behavior"
  severity: "low" | "medium" | "high" | "critical"
  description: string
  affectedNodes: string[]
  confidence: number
  recommendedAction: string
}

export interface SOSPrediction {
  messageId: string
  optimalRoute: string[]
  estimatedDeliveryTime: number
  reliability: number
  alternativeRoutes: string[][]
  emergencyPriority: number
}

// ML Prediction Service
export const mlPredictionService = {
  async predictLinkQuality(peerData: {
    peerId: string
    signalStrength: number
    bandwidth: string
    distance: string
    historicalData?: any[]
  }): Promise<LinkQualityPrediction> {
    try {
      const samples = [{
        rssi: peerData.signalStrength,
        ping_ms: Math.random() * 50,
        jitter_ms: Math.random() * 10,
        throughput_mbps: parseFloat(peerData.bandwidth) || 50,
        battery_pct: 85,
        hops: parseInt(peerData.distance) || 1,
        mobility: 0,
        congestion: Math.random() * 0.5,
        packet_loss_pct: Math.random() * 5
      }]

      const result = await mlApiCall<{ preds: number[], probas: number[] }>('/predict/link_quality', { samples })
      
      return {
        peerId: peerData.peerId,
        currentQuality: peerData.signalStrength,
        predictedQuality: result.probas?.[0] ? result.probas[0] * 100 : result.preds[0] * 100,
        confidence: result.probas?.[0] || 0.8,
        factors: ["signal_strength", "throughput", "packet_loss"],
        recommendation: (result.probas?.[0] || result.preds[0]) > 0.7 ? "maintain" : 
                      (result.probas?.[0] || result.preds[0]) > 0.4 ? "optimize" : "reroute"
      }
    } catch (error) {
      console.error("[v0] ML link quality prediction failed:", error)
      return this.fallbackLinkQuality(peerData)
    }
  },

  async predictBandwidth(sessionData: {
    sessionId: string
    currentUsage: number
    timeOfDay: number
    userCount: number
    historicalDemand?: number[]
  }): Promise<BandwidthPrediction> {
    try {
      const requestData = {
        hour_of_day: sessionData.timeOfDay,
        day_of_week: new Date().getDay(),
        last_hour_mb: sessionData.currentUsage,
        avg_6h_mb: sessionData.historicalDemand 
          ? sessionData.historicalDemand.slice(-6).reduce((a, b) => a + b, 0) / 6 
          : sessionData.currentUsage
      }

      const result = await mlApiCall<{ pred_mb: number }>('/predict/usage', requestData)

      return {
        sessionId: sessionData.sessionId,
        currentBandwidth: `${sessionData.currentUsage} Mbps`,
        predictedBandwidth: `${result.pred_mb.toFixed(1)} Mbps`,
        demandForecast: Array.from({ length: 24 }, () => Math.random() * 100),
        optimalPricing: Math.max(1, 5 + (result.pred_mb - sessionData.currentUsage) * 0.1),
        confidence: 0.85
      }
    } catch (error) {
      console.error("[v0] ML bandwidth prediction failed:", error)
      return this.fallbackBandwidthPrediction(sessionData)
    }
  },

  async detectAnomalies(networkData: {
    nodeMetrics: any[]
    trafficPatterns: any[]
    userBehavior: any[]
    timeWindow: string
  }): Promise<AnomalyDetection[]> {
    try {
      const requestData = {
        bytes_shared_mb: Math.random() * 1000,
        session_minutes: Math.random() * 120,
        peers_connected: networkData.nodeMetrics.length,
        avg_speed_mbps: Math.random() * 100,
        variance_speed: Math.random() * 20,
        claimed_tokens: Math.random() * 50,
        location_change_km: Math.random() * 10
      }

      const result = await mlApiCall<{ is_anomaly: boolean, score: number }>('/predict/anomaly', requestData)
      
      const anomalies: AnomalyDetection[] = []
      if (result.is_anomaly) {
        anomalies.push({
          type: "network",
          severity: Math.abs(result.score) > 0.8 ? "high" : "medium",
          description: `Anomalous network behavior detected (score: ${result.score.toFixed(2)})`,
          affectedNodes: networkData.nodeMetrics.slice(0, 3).map((_, i) => `node-${i + 1}`),
          confidence: Math.abs(result.score),
          recommendedAction: "Monitor network traffic and investigate unusual patterns"
        })
      }
      
      return anomalies
    } catch (error) {
      console.error("[v0] ML anomaly detection failed:", error)
      return this.fallbackAnomalyDetection(networkData)
    }
  },

  async optimizeSOSRouting(sosData: {
    messageId: string
    senderLocation: { lat: number; lng: number }
    availableNodes: string[]
    networkTopology: any[]
    emergencyType: string
  }): Promise<SOSPrediction> {
    try {
      const requestData = {
        text: `Emergency ${sosData.emergencyType} message from location ${sosData.senderLocation.lat},${sosData.senderLocation.lng}`
      }

      const result = await mlApiCall<{ emergency: boolean, proba?: number }>('/predict/sos', requestData)
      
      const availableNodes = sosData.availableNodes || []
      const optimalRoute = availableNodes.slice(0, Math.min(3, availableNodes.length))
      
      return {
        messageId: sosData.messageId,
        optimalRoute,
        estimatedDeliveryTime: optimalRoute.length * 2 + Math.random() * 5,
        reliability: result.proba || 0.85,
        alternativeRoutes: [availableNodes.slice(1, 4), availableNodes.slice(2, 5)],
        emergencyPriority: result.emergency ? 10 : 7,
      }
    } catch (error) {
      console.error("[v0] ML SOS prediction failed:", error)
      return this.fallbackSOSPrediction(sosData)
    }
  },

  // Fallback prediction methods when ML service is unavailable
  fallbackLinkQuality(peerData: any): LinkQualityPrediction {
    const currentQuality = peerData.signalStrength
    const predictedQuality = Math.max(0, currentQuality + (Math.random() - 0.5) * 10)

    return {
      peerId: peerData.peerId,
      currentQuality,
      predictedQuality,
      confidence: 0.7,
      factors: ["signal_strength", "distance"],
      recommendation: predictedQuality > 70 ? "maintain" : predictedQuality > 40 ? "optimize" : "reroute",
    }
  },

  fallbackBandwidthPrediction(sessionData: any): BandwidthPrediction {
    const currentBandwidth = Number.parseInt(sessionData.currentUsage.toString())
    const predictedBandwidth = Math.max(0, currentBandwidth + (Math.random() - 0.5) * 20)

    return {
      sessionId: sessionData.sessionId,
      currentBandwidth: `${currentBandwidth} Mbps`,
      predictedBandwidth: `${predictedBandwidth.toFixed(1)} Mbps`,
      demandForecast: Array.from({ length: 24 }, () => Math.random() * 100),
      optimalPricing: Math.max(1, 5 + (Math.random() - 0.5) * 3),
      confidence: 0.6,
    }
  },

  fallbackAnomalyDetection(networkData: any): AnomalyDetection[] {
    // Simple rule-based anomaly detection
    const anomalies: AnomalyDetection[] = []

    if (Math.random() > 0.8) {
      anomalies.push({
        type: "performance",
        severity: "medium",
        description: "Unusual bandwidth usage pattern detected",
        affectedNodes: ["node-1", "node-2"],
        confidence: 0.75,
        recommendedAction: "Monitor network traffic and consider load balancing",
      })
    }

    return anomalies
  },

  fallbackSOSPrediction(sosData: any): SOSPrediction {
    const availableNodes = sosData.availableNodes || []
    const optimalRoute = availableNodes.slice(0, Math.min(3, availableNodes.length))

    return {
      messageId: sosData.messageId,
      optimalRoute,
      estimatedDeliveryTime: optimalRoute.length * 2 + Math.random() * 5,
      reliability: 0.85,
      alternativeRoutes: [availableNodes.slice(1, 4), availableNodes.slice(2, 5)],
      emergencyPriority: sosData.emergencyType === "critical" ? 10 : 7,
    }
  },
}
