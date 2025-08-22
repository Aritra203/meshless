"use client"

import { useState } from 'react'
import { connectionTester, quickConnectionTest, ConnectionTestResult } from '../../lib/connection-test'

export default function ConnectionTestPage() {
  const [testResults, setTestResults] = useState<ConnectionTestResult[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [quickTestResult, setQuickTestResult] = useState<{ backend: boolean, ml: boolean } | null>(null)

  const runQuickTest = async () => {
    setIsLoading(true)
    try {
      const result = await quickConnectionTest()
      setQuickTestResult(result)
    } catch (error) {
      console.error('Quick test failed:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const runFullTest = async () => {
    setIsLoading(true)
    try {
      const results = await connectionTester.runAllTests()
      setTestResults(results)
    } catch (error) {
      console.error('Full test failed:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return '✅'
      case 'error': return '❌'
      case 'timeout': return '⏰'
      default: return '❓'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600'
      case 'error': return 'text-red-600'
      case 'timeout': return 'text-yellow-600'
      default: return 'text-gray-600'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          🔗 API Connection Tester
        </h1>
        
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Quick Connection Test</h2>
          <div className="flex gap-4 mb-4">
            <button
              onClick={runQuickTest}
              disabled={isLoading}
              className="bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-4 py-2 rounded"
            >
              {isLoading ? 'Testing...' : 'Run Quick Test'}
            </button>
            <button
              onClick={runFullTest}
              disabled={isLoading}
              className="bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white px-4 py-2 rounded"
            >
              {isLoading ? 'Testing...' : 'Run Full Test'}
            </button>
          </div>
          
          {quickTestResult && (
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded">
              <div className="flex items-center gap-2">
                <span className="font-medium">Backend:</span>
                <span className={quickTestResult.backend ? 'text-green-600' : 'text-red-600'}>
                  {quickTestResult.backend ? '✅ Connected' : '❌ Failed'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-medium">ML Service:</span>
                <span className={quickTestResult.ml ? 'text-green-600' : 'text-red-600'}>
                  {quickTestResult.ml ? '✅ Connected' : '❌ Failed'}
                </span>
              </div>
            </div>
          )}
        </div>

        {testResults.length > 0 && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Detailed Test Results</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="text-center p-4 bg-green-50 rounded">
                <div className="text-2xl font-bold text-green-600">
                  {testResults.filter(r => r.status === 'success').length}
                </div>
                <div className="text-sm text-green-700">Successful</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded">
                <div className="text-2xl font-bold text-red-600">
                  {testResults.filter(r => r.status === 'error').length}
                </div>
                <div className="text-sm text-red-700">Failed</div>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded">
                <div className="text-2xl font-bold text-yellow-600">
                  {testResults.filter(r => r.status === 'timeout').length}
                </div>
                <div className="text-sm text-yellow-700">Timeout</div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-gray-300 p-2 text-left">Status</th>
                    <th className="border border-gray-300 p-2 text-left">Service</th>
                    <th className="border border-gray-300 p-2 text-left">Endpoint</th>
                    <th className="border border-gray-300 p-2 text-right">Response Time</th>
                    <th className="border border-gray-300 p-2 text-left">Error</th>
                  </tr>
                </thead>
                <tbody>
                  {testResults.map((result, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border border-gray-300 p-2 text-center">
                        <span className="text-lg">{getStatusIcon(result.status)}</span>
                      </td>
                      <td className="border border-gray-300 p-2 font-medium">
                        {result.service}
                      </td>
                      <td className="border border-gray-300 p-2 font-mono text-sm">
                        {result.endpoint}
                      </td>
                      <td className="border border-gray-300 p-2 text-right">
                        <span className={getStatusColor(result.status)}>
                          {result.responseTime}ms
                        </span>
                      </td>
                      <td className="border border-gray-300 p-2 text-sm text-red-600">
                        {result.error || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-medium text-blue-900 mb-2">Service URLs:</h3>
          <div className="text-sm text-blue-800 space-y-1">
            <div><strong>Backend:</strong> https://meshless-backend.onrender.com</div>
            <div><strong>ML Service:</strong> https://meshchain-production.up.railway.app</div>
          </div>
        </div>
      </div>
    </div>
  )
}
