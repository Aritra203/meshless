// API Configuration for connecting to deployed services
export const API_CONFIG = {
  BACKEND_URL: 'https://meshless-backend.onrender.com',
  ML_URL: 'https://meshchain-production.up.railway.app',
}

// API client utility function
export async function apiCall<T>(
  endpoint: string, 
  options: RequestInit = {},
  isML = false
): Promise<T> {
  const baseURL = isML ? API_CONFIG.ML_URL : API_CONFIG.BACKEND_URL
  const url = `${baseURL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`
  
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  }

  // Add auth token if available
  const token = typeof window !== 'undefined' ? localStorage.getItem('meshnet_token') : null
  if (token && !isML) {
    defaultOptions.headers = {
      ...defaultOptions.headers,
      'Authorization': `Bearer ${token}`,
    }
  }

  try {
    const response = await fetch(url, defaultOptions)
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error(`API call failed for ${url}:`, error)
    throw error
  }
}

// ML-specific API call helper
export async function mlApiCall<T>(endpoint: string, data?: any): Promise<T> {
  return apiCall<T>(endpoint, {
    method: data ? 'POST' : 'GET',
    body: data ? JSON.stringify(data) : undefined,
  }, true)
}
