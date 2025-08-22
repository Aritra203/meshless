"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { emergencyService, type EmergencyContact } from "@/lib/emergency"
import { authService } from "@/lib/auth"
import { Plus, Trash2, Phone, Users } from "lucide-react"

export function EmergencyContacts() {
  const [contacts, setContacts] = useState<EmergencyContact[]>([])
  const [isAdding, setIsAdding] = useState(false)
  const [newContact, setNewContact] = useState({
    name: "",
    relationship: "",
    phone: "",
    meshId: "",
    priority: "medium" as EmergencyContact["priority"],
  })

  const user = authService.getCurrentUserSync()

  useEffect(() => {
    loadContacts()
  }, [])

  const loadContacts = async () => {
    if (!user) return

    try {
      const userContacts = await emergencyService.getEmergencyContacts(user.id)
      setContacts(userContacts)
    } catch (error) {
      console.error("Failed to load emergency contacts:", error)
    }
  }

  const handleAddContact = async () => {
    if (!user || !newContact.name || !newContact.relationship) return

    try {
      await emergencyService.addEmergencyContact(user.id, newContact)
      setNewContact({
        name: "",
        relationship: "",
        phone: "",
        meshId: "",
        priority: "medium",
      })
      setIsAdding(false)
      loadContacts()
    } catch (error) {
      console.error("Failed to add contact:", error)
    }
  }

  const handleRemoveContact = async (contactId: string) => {
    try {
      await emergencyService.removeEmergencyContact(contactId)
      loadContacts()
    } catch (error) {
      console.error("Failed to remove contact:", error)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500/10 text-red-500 border-red-500/20"
      case "medium":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
      case "low":
        return "bg-green-500/10 text-green-500 border-green-500/20"
      default:
        return "bg-gray-500/10 text-gray-500 border-gray-500/20"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          Emergency Contacts
        </CardTitle>
        <CardDescription>Manage your emergency contacts for SOS messages</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Add Contact Form */}
          {isAdding ? (
            <div className="p-4 rounded-lg border border-border bg-card/50 space-y-4">
              <h3 className="font-semibold">Add Emergency Contact</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder="Contact name"
                    value={newContact.name}
                    onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="relationship">Relationship</Label>
                  <Input
                    id="relationship"
                    placeholder="e.g., Family, Friend, Colleague"
                    value={newContact.relationship}
                    onChange={(e) => setNewContact({ ...newContact, relationship: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    placeholder="+1-555-0123"
                    value={newContact.phone}
                    onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={newContact.priority}
                    onValueChange={(value: EmergencyContact["priority"]) =>
                      setNewContact({ ...newContact, priority: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High Priority</SelectItem>
                      <SelectItem value="medium">Medium Priority</SelectItem>
                      <SelectItem value="low">Low Priority</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button onClick={handleAddContact} disabled={!newContact.name || !newContact.relationship}>
                  Add Contact
                </Button>
                <Button variant="outline" onClick={() => setIsAdding(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button onClick={() => setIsAdding(true)} className="w-full" variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Add Emergency Contact
            </Button>
          )}

          {/* Contacts List */}
          <div className="space-y-3">
            {contacts.map((contact) => (
              <div key={contact.id} className="p-4 rounded-lg border border-border bg-card/50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{contact.name}</h3>
                      <Badge variant="outline" className={getPriorityColor(contact.priority)}>
                        {contact.priority}
                      </Badge>
                    </div>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div>Relationship: {contact.relationship}</div>
                      {contact.phone && (
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {contact.phone}
                        </div>
                      )}
                      {contact.meshId && <div>Mesh ID: {contact.meshId}</div>}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveContact(contact.id)}
                    className="text-red-500 hover:text-red-600 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {contacts.length === 0 && !isAdding && (
            <div className="text-center py-8 text-muted-foreground">
              No emergency contacts added yet. Add contacts to receive your emergency messages.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
