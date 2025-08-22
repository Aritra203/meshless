"use client"

import { useState } from 'react'
import { API_CONFIG, apiCall } from '../../lib/api'

export default function ApiDebugPage() {
  const [result, setResult] = useState('')
  const [loading, setLoading] = useState(false)

  const testConnection = async () => {
    setLoading(true)
    try {
      console.log('API_CONFIG:', API_CONFIG)
      console.log('Testing connection to:', API_CONFIG.BACKEND_URL)
      
      const response = await fetch(API_CONFIG.BACKEND_URL)
      const data = await response.text()
      
      setResult(`✅ Connection successful!\nURL: ${API_CONFIG.BACKEND_URL}\nResponse: ${data}`)
    } catch (error) {
      setResult(`❌ Connection failed!\nURL: ${API_CONFIG.BACKEND_URL}\nError: ${error}`)
      console.error('Connection test failed:', error)
    } finally {
      setLoading(false)
    }
  }

  const testLogin = async () => {
    setLoading(true)
    try {
      console.log('Testing login to:', `${API_CONFIG.BACKEND_URL}/api/auth/login`)
      
      const response = await apiCall('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: 'provider@example.com',
          password: 'Provider@123'
        })
      })
      
      setResult(`✅ Login successful!\nResponse: ${JSON.stringify(response, null, 2)}`)
    } catch (error) {
      setResult(`❌ Login failed!\nError: ${error}`)
      console.error('Login test failed:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          🔧 API Debug Page
        </h1>
        
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">API Configuration</h2>
          <div className="bg-gray-100 p-4 rounded font-mono text-sm">
            <div><strong>Backend URL:</strong> {API_CONFIG.BACKEND_URL}</div>
            <div><strong>ML URL:</strong> {API_CONFIG.ML_URL}</div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Connection Tests</h2>
          <div className="flex gap-4 mb-4">
            <button
              onClick={testConnection}
              disabled={loading}
              className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-4 py-2 rounded"
            >
              {loading ? 'Testing...' : 'Test Backend Connection'}
            </button>
            <button
              onClick={testLogin}
              disabled={loading}
              className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white px-4 py-2 rounded"
            >
              {loading ? 'Testing...' : 'Test Login API'}
            </button>
          </div>
          
          {result && (
            <div className="bg-gray-100 p-4 rounded font-mono text-sm whitespace-pre-wrap">
              {result}
            </div>
          )}
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="font-medium text-yellow-800 mb-2">Demo Credentials:</h3>
          <div className="text-sm text-yellow-700">
            <div><strong>Provider:</strong> provider@example.com / Provider@123</div>
            <div><strong>Consumer:</strong> consumer@example.com / Consumer@123</div>
          </div>
        </div>
      </div>
    </div>
  )
}
