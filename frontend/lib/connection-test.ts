// Connection test utility for verifying backend and ML service endpoints
import { API_CONFIG, apiCall, mlApiCall } from './api'

export interface ConnectionTestResult {
  service: string
  endpoint: string
  status: 'success' | 'error' | 'timeout'
  responseTime: number
  error?: string
  data?: any
}

export class ConnectionTester {
  private results: ConnectionTestResult[] = []

  async testBackendHealth(): Promise<ConnectionTestResult> {
    const startTime = Date.now()
    try {
      const response = await fetch(`${API_CONFIG.BACKEND_URL}/`, {
        method: 'GET',
        signal: AbortSignal.timeout(10000), // 10 second timeout
      })
      
      const data = await response.json()
      const responseTime = Date.now() - startTime
      
      if (response.ok && data.ok) {
        return {
          service: 'Backend',
          endpoint: '/',
          status: 'success',
          responseTime,
          data
        }
      } else {
        return {
          service: 'Backend',
          endpoint: '/',
          status: 'error',
          responseTime,
          error: `HTTP ${response.status}: ${response.statusText}`
        }
      }
    } catch (error) {
      return {
        service: 'Backend',
        endpoint: '/',
        status: error instanceof Error && error.name === 'TimeoutError' ? 'timeout' : 'error',
        responseTime: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  async testMLHealth(): Promise<ConnectionTestResult> {
    const startTime = Date.now()
    try {
      const response = await fetch(`${API_CONFIG.ML_URL}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(10000),
      })
      
      const data = await response.json()
      const responseTime = Date.now() - startTime
      
      if (response.ok && data.status === 'ok') {
        return {
          service: 'ML Service',
          endpoint: '/health',
          status: 'success',
          responseTime,
          data
        }
      } else {
        return {
          service: 'ML Service',
          endpoint: '/health',
          status: 'error',
          responseTime,
          error: `HTTP ${response.status}: ${response.statusText}`
        }
      }
    } catch (error) {
      return {
        service: 'ML Service',
        endpoint: '/health',
        status: error instanceof Error && error.name === 'TimeoutError' ? 'timeout' : 'error',
        responseTime: Date.now() - startTime,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  async testBackendEndpoints(): Promise<ConnectionTestResult[]> {
    const endpoints = [
      '/api/mesh/peers',
      '/api/blockchain/network-stats',
      '/api/emergency/stats',
      '/api/leaderboard',
    ]

    const results: ConnectionTestResult[] = []
    
    for (const endpoint of endpoints) {
      const startTime = Date.now()
      try {
        const response = await fetch(`${API_CONFIG.BACKEND_URL}${endpoint}`, {
          method: 'GET',
          signal: AbortSignal.timeout(5000),
        })
        
        const responseTime = Date.now() - startTime
        
        if (response.ok) {
          const data = await response.json()
          results.push({
            service: 'Backend',
            endpoint,
            status: 'success',
            responseTime,
            data
          })
        } else {
          results.push({
            service: 'Backend',
            endpoint,
            status: 'error',
            responseTime,
            error: `HTTP ${response.status}: ${response.statusText}`
          })
        }
      } catch (error) {
        results.push({
          service: 'Backend',
          endpoint,
          status: error instanceof Error && error.name === 'TimeoutError' ? 'timeout' : 'error',
          responseTime: Date.now() - startTime,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return results
  }

  async testMLEndpoints(): Promise<ConnectionTestResult[]> {
    const results: ConnectionTestResult[] = []

    // Test models info endpoint
    const startTime1 = Date.now()
    try {
      const response = await fetch(`${API_CONFIG.ML_URL}/models/info`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      })
      
      const responseTime = Date.now() - startTime1
      
      if (response.ok) {
        const data = await response.json()
        results.push({
          service: 'ML Service',
          endpoint: '/models/info',
          status: 'success',
          responseTime,
          data
        })
      } else {
        results.push({
          service: 'ML Service',
          endpoint: '/models/info',
          status: 'error',
          responseTime,
          error: `HTTP ${response.status}: ${response.statusText}`
        })
      }
    } catch (error) {
      results.push({
        service: 'ML Service',
        endpoint: '/models/info',
        status: 'error',
        responseTime: Date.now() - startTime1,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }

    // Test prediction endpoints with sample data
    const predictionTests = [
      {
        endpoint: '/predict/link_quality',
        data: {
          samples: [{
            rssi: -50,
            ping_ms: 25,
            jitter_ms: 2,
            throughput_mbps: 50,
            battery_pct: 85,
            hops: 1,
            mobility: 0,
            congestion: 0.2,
            packet_loss_pct: 1
          }]
        }
      },
      {
        endpoint: '/predict/usage',
        data: {
          hour_of_day: 14,
          day_of_week: 2,
          last_hour_mb: 100,
          avg_6h_mb: 85
        }
      },
      {
        endpoint: '/predict/anomaly',
        data: {
          bytes_shared_mb: 500,
          session_minutes: 60,
          peers_connected: 3,
          avg_speed_mbps: 45,
          variance_speed: 5,
          claimed_tokens: 25,
          location_change_km: 0
        }
      },
      {
        endpoint: '/predict/sos',
        data: {
          text: "Emergency help needed"
        }
      }
    ]

    for (const test of predictionTests) {
      const startTime = Date.now()
      try {
        const response = await fetch(`${API_CONFIG.ML_URL}${test.endpoint}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(test.data),
          signal: AbortSignal.timeout(5000),
        })
        
        const responseTime = Date.now() - startTime
        
        if (response.ok) {
          const data = await response.json()
          results.push({
            service: 'ML Service',
            endpoint: test.endpoint,
            status: 'success',
            responseTime,
            data
          })
        } else {
          results.push({
            service: 'ML Service',
            endpoint: test.endpoint,
            status: 'error',
            responseTime,
            error: `HTTP ${response.status}: ${response.statusText}`
          })
        }
      } catch (error) {
        results.push({
          service: 'ML Service',
          endpoint: test.endpoint,
          status: 'error',
          responseTime: Date.now() - startTime,
          error: error instanceof Error ? error.message : 'Unknown error'
        })
      }
    }

    return results
  }

  async runAllTests(): Promise<ConnectionTestResult[]> {
    console.log('🔄 Starting connection tests...')
    
    const results: ConnectionTestResult[] = []
    
    // Test health endpoints first
    console.log('Testing health endpoints...')
    results.push(await this.testBackendHealth())
    results.push(await this.testMLHealth())
    
    // Test backend endpoints
    console.log('Testing backend endpoints...')
    const backendResults = await this.testBackendEndpoints()
    results.push(...backendResults)
    
    // Test ML endpoints
    console.log('Testing ML endpoints...')
    const mlResults = await this.testMLEndpoints()
    results.push(...mlResults)
    
    this.results = results
    this.printResults()
    
    return results
  }

  printResults(): void {
    console.log('\n📊 Connection Test Results:')
    console.log('=' .repeat(60))
    
    const successCount = this.results.filter(r => r.status === 'success').length
    const errorCount = this.results.filter(r => r.status === 'error').length
    const timeoutCount = this.results.filter(r => r.status === 'timeout').length
    
    console.log(`✅ Successful: ${successCount}`)
    console.log(`❌ Failed: ${errorCount}`)
    console.log(`⏰ Timeout: ${timeoutCount}`)
    console.log(`📈 Total: ${this.results.length}`)
    
    console.log('\nDetailed Results:')
    this.results.forEach(result => {
      const icon = result.status === 'success' ? '✅' : result.status === 'timeout' ? '⏰' : '❌'
      console.log(`${icon} ${result.service} ${result.endpoint} - ${result.responseTime}ms`)
      if (result.error) {
        console.log(`   Error: ${result.error}`)
      }
    })
  }

  getHealthStatus(): { backend: boolean, ml: boolean, overall: boolean } {
    const backendResults = this.results.filter(r => r.service === 'Backend')
    const mlResults = this.results.filter(r => r.service === 'ML Service')
    
    const backendHealthy = backendResults.length > 0 && backendResults.some(r => r.status === 'success')
    const mlHealthy = mlResults.length > 0 && mlResults.some(r => r.status === 'success')
    
    return {
      backend: backendHealthy,
      ml: mlHealthy,
      overall: backendHealthy && mlHealthy
    }
  }
}

// Export singleton instance
export const connectionTester = new ConnectionTester()

// Utility function to run quick connection test
export async function quickConnectionTest(): Promise<{ backend: boolean, ml: boolean }> {
  try {
    const backendResponse = await fetch(`${API_CONFIG.BACKEND_URL}/`, { 
      method: 'GET',
      signal: AbortSignal.timeout(5000)
    })
    const mlResponse = await fetch(`${API_CONFIG.ML_URL}/health`, { 
      method: 'GET',
      signal: AbortSignal.timeout(5000)
    })
    
    return {
      backend: backendResponse.ok,
      ml: mlResponse.ok
    }
  } catch (error) {
    console.error('Quick connection test failed:', error)
    return { backend: false, ml: false }
  }
}
