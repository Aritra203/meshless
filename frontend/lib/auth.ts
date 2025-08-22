"use client"

import { useState, useEffect } from "react"
import { apiCall } from "./api"

export type UserRole = "consumer" | "provider" | "admin"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  walletAddress?: string
  tokensEarned: number
  joinedAt: string
}

// Mock user storage (in production, this would be a database)
const users: User[] = [
  {
    id: "1",
    email: "admin@meshnet.com",
    name: "Admin User",
    role: "admin",
    tokensEarned: 0,
    joinedAt: new Date().toISOString(),
  },
]

let currentUser: User | null = null

export const authService = {
  async register(
    email: string,
    password: string,
    name: string,
    role: UserRole,
  ): Promise<{ user: User; success: boolean; error?: string }> {
    try {
      const response = await apiCall<{ user: User; token: string }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name, role })
      })

      if (response.token) {
        if (typeof window !== 'undefined') {
          localStorage.setItem("meshnet_token", response.token)
          localStorage.setItem("meshnet_user", JSON.stringify(response.user))
        }
        currentUser = response.user
      }

      return { user: response.user, success: true }
    } catch (error) {
      console.error("Registration failed:", error)
      return { user: {} as User, success: false, error: "Registration failed" }
    }
  },

  async login(email: string, password: string): Promise<{ user: User; success: boolean; error?: string }> {
    try {
      const response = await apiCall<{ user: User; token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      })

      if (response.token) {
        if (typeof window !== 'undefined') {
          localStorage.setItem("meshnet_token", response.token)
          localStorage.setItem("meshnet_user", JSON.stringify(response.user))
        }
        currentUser = response.user
      }

      return { user: response.user, success: true }
    } catch (error) {
      console.error("Login failed:", error)
      return { user: {} as User, success: false, error: "Invalid credentials" }
    }
  },

  async logout(): Promise<void> {
    currentUser = null
    if (typeof window !== 'undefined') {
      localStorage.removeItem("meshnet_user")
      localStorage.removeItem("meshnet_token")
    }
  },

  async getCurrentUser(): Promise<User | null> {
    if (currentUser) return currentUser

    // Check if we're on the client side
    if (typeof window === 'undefined') {
      return null // Return null during SSR
    }

    // Try to restore from localStorage
    const stored = localStorage.getItem("meshnet_user")
    const token = localStorage.getItem("meshnet_token")
    
    if (stored && token) {
      try {
        // Verify token with backend
        const response = await apiCall<{ user: User }>('/api/auth/me')
        currentUser = response.user
        localStorage.setItem("meshnet_user", JSON.stringify(response.user))
        return currentUser
      } catch (error) {
        // Token is invalid, clear storage
        localStorage.removeItem("meshnet_user")
        localStorage.removeItem("meshnet_token")
        return null
      }
    }

    return null
  },

  // Synchronous version for components that expect immediate response
  getCurrentUserSync(): User | null {
    // Check if we're on the client side
    if (typeof window === 'undefined') {
      return null // Return null during SSR
    }
    
    if (currentUser) return currentUser

    // Try to restore from localStorage (no API validation)
    const stored = localStorage.getItem("meshnet_user")
    if (stored) {
      try {
        currentUser = JSON.parse(stored)
        return currentUser
      } catch (error) {
        localStorage.removeItem("meshnet_user")
        return null
      }
    }

    return null
  },

  isAuthenticated(): boolean {
    const token = typeof window !== 'undefined' ? localStorage.getItem("meshnet_token") : null
    return token !== null
  },
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Initialize user state from authService
    const initializeUser = async () => {
      // First, try to get user synchronously from localStorage
      const syncUser = authService.getCurrentUserSync()
      if (syncUser) {
        setUser(syncUser)
        setLoading(false)
        
        // Then validate the token in the background
        try {
          const validatedUser = await authService.getCurrentUser()
          if (validatedUser) {
            setUser(validatedUser)
          } else {
            // Token was invalid, clear user
            setUser(null)
          }
        } catch (error) {
          console.error('Token validation failed:', error)
          setUser(null)
        }
      } else {
        setLoading(false)
      }
    }
    initializeUser()
  }, [])

  const login = async (email: string, password: string) => {
    const result = await authService.login(email, password)
    if (result.success) {
      setUser(result.user)
    }
    return result
  }

  const register = async (email: string, password: string, name: string, role: UserRole) => {
    const result = await authService.register(email, password, name, role)
    if (result.success) {
      setUser(result.user)
    }
    return result
  }

  const logout = async () => {
    await authService.logout()
    setUser(null)
  }

  return {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    // Provide sync access to user for components
    getUserSync: () => user || authService.getCurrentUserSync(),
  }
}

// Utility function for components that need immediate user access
export function getCurrentUserForComponent(): User | null {
  return authService.getCurrentUserSync()
}
