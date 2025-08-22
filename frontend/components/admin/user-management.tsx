"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertTriangle, Shield, Search, UserX, Key, Star } from "lucide-react"
import { adminAPI, type AdminUser } from "@/lib/admin"

export function UserManagement() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [newProviderCode, setNewProviderCode] = useState("")

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      const userData = await adminAPI.getUsers()
      setUsers(userData)
    } catch (error) {
      console.error("Failed to load users:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleBlockUser = async (userId: string) => {
    try {
      await adminAPI.blockUser(userId)
      setUsers(users.map((user) => (user.id === userId ? { ...user, status: "blocked" } : user)))
    } catch (error) {
      console.error("Failed to block user:", error)
    }
  }

  const generateProviderCode = async () => {
    try {
      const code = await adminAPI.generateProviderCode()
      setNewProviderCode(code)
    } catch (error) {
      console.error("Failed to generate provider code:", error)
    }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-emerald-500/20 text-emerald-400"
      case "blocked":
        return "bg-red-500/20 text-red-400"
      case "suspended":
        return "bg-yellow-500/20 text-yellow-400"
      default:
        return "bg-gray-500/20 text-gray-400"
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case "provider":
        return "bg-blue-500/20 text-blue-400"
      case "consumer":
        return "bg-purple-500/20 text-purple-400"
      case "admin":
        return "bg-emerald-500/20 text-emerald-400"
      default:
        return "bg-gray-500/20 text-gray-400"
    }
  }

  if (loading) {
    return (
      <Card className="border-emerald-500/20">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 border-emerald-500/20 focus:border-emerald-500"
          />
        </div>
        <Button onClick={generateProviderCode} className="bg-emerald-600 hover:bg-emerald-700">
          <Key className="h-4 w-4 mr-2" />
          Generate Provider Code
        </Button>
      </div>

      {newProviderCode && (
        <Card className="border-emerald-500/20 bg-emerald-500/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">New Provider Access Code:</p>
                <p className="text-lg font-mono text-emerald-400">{newProviderCode}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigator.clipboard.writeText(newProviderCode)}
                className="border-emerald-500/20"
              >
                Copy
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-emerald-500/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-400" />
            User Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow className="border-emerald-500/20">
                <TableHead>User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Sessions</TableHead>
                <TableHead>Reputation</TableHead>
                <TableHead>Last Active</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id} className="border-emerald-500/10">
                  <TableCell>
                    <div>
                      <p className="font-medium">{user.email}</p>
                      <p className="text-sm text-gray-400">ID: {user.id}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getRoleColor(user.role)}>{user.role}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(user.status)}>{user.status}</Badge>
                  </TableCell>
                  <TableCell>{user.totalSessions}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-400" />
                      {user.reputation}
                    </div>
                  </TableCell>
                  <TableCell>{user.lastActive}</TableCell>
                  <TableCell>
                    {user.status === "active" && user.reputation < 3 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleBlockUser(user.id)}
                        className="border-red-500/20 text-red-400 hover:bg-red-500/10"
                      >
                        <UserX className="h-4 w-4 mr-1" />
                        Block
                      </Button>
                    )}
                    {user.reputation < 3 && <AlertTriangle className="h-4 w-4 text-yellow-400 ml-2" />}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
