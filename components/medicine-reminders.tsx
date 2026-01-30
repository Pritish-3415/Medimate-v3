"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Pill, Plus, Clock, Edit, Trash2, Check, AlertCircle, Bell, History } from "lucide-react"
import { cn } from "@/lib/utils"

interface MedicineReminder {
  id: string
  name: string
  dosage: string
  frequency: "daily" | "twice-daily" | "three-times-daily" | "weekly" | "as-needed"
  times: string[]
  startDate: Date
  endDate?: Date
  notes?: string
  color: string
  createdAt: Date
}

interface DoseRecord {
  id: string
  reminderId: string
  scheduledTime: Date
  takenTime?: Date
  status: "pending" | "taken" | "missed" | "skipped"
}

const frequencyOptions = [
  { value: "daily", label: "Once Daily", times: 1 },
  { value: "twice-daily", label: "Twice Daily", times: 2 },
  { value: "three-times-daily", label: "Three Times Daily", times: 3 },
  { value: "weekly", label: "Weekly", times: 1 },
  { value: "as-needed", label: "As Needed", times: 0 },
]

const medicineColors = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899"]

export function MedicineReminders() {
  const [reminders, setReminders] = useState<MedicineReminder[]>([])
  const [doseRecords, setDoseRecords] = useState<DoseRecord[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingReminder, setEditingReminder] = useState<MedicineReminder | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    dosage: "",
    frequency: "daily" as const,
    times: ["08:00"],
    startDate: new Date().toISOString().split("T")[0],
    endDate: "",
    notes: "",
    color: medicineColors[0],
  })

  // Load data from localStorage
  useEffect(() => {
    const savedReminders = localStorage.getItem("medimate-reminders")
    const savedDoseRecords = localStorage.getItem("medimate-dose-records")

    if (savedReminders) {
      const parsed = JSON.parse(savedReminders)
      setReminders(
        parsed.map((reminder: any) => ({
          ...reminder,
          startDate: new Date(reminder.startDate),
          endDate: reminder.endDate ? new Date(reminder.endDate) : undefined,
          createdAt: new Date(reminder.createdAt),
        })),
      )
    }

    if (savedDoseRecords) {
      const parsed = JSON.parse(savedDoseRecords)
      setDoseRecords(
        parsed.map((record: any) => ({
          ...record,
          scheduledTime: new Date(record.scheduledTime),
          takenTime: record.takenTime ? new Date(record.takenTime) : undefined,
        })),
      )
    }
  }, [])

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("medimate-reminders", JSON.stringify(reminders))
  }, [reminders])

  useEffect(() => {
    localStorage.setItem("medimate-dose-records", JSON.stringify(doseRecords))
  }, [doseRecords])

  // Generate upcoming doses
  const getUpcomingDoses = () => {
    const now = new Date()
    const upcoming: Array<{
      reminder: MedicineReminder
      scheduledTime: Date
      record?: DoseRecord
    }> = []

    reminders.forEach((reminder) => {
      if (reminder.frequency === "as-needed") return

      const today = new Date()
      for (let i = 0; i < 7; i++) {
        const date = new Date(today)
        date.setDate(date.getDate() + i)

        reminder.times.forEach((time) => {
          const [hours, minutes] = time.split(":").map(Number)
          const scheduledTime = new Date(date)
          scheduledTime.setHours(hours, minutes, 0, 0)

          if (scheduledTime >= reminder.startDate && (!reminder.endDate || scheduledTime <= reminder.endDate)) {
            const existingRecord = doseRecords.find(
              (record) =>
                record.reminderId === reminder.id &&
                Math.abs(record.scheduledTime.getTime() - scheduledTime.getTime()) < 60000,
            )

            upcoming.push({
              reminder,
              scheduledTime,
              record: existingRecord,
            })
          }
        })
      }
    })

    return upcoming.sort((a, b) => a.scheduledTime.getTime() - b.scheduledTime.getTime())
  }

  const handleFormChange = (field: string, value: any) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value }

      // Update times array based on frequency
      if (field === "frequency") {
        const option = frequencyOptions.find((opt) => opt.value === value)
        if (option && option.times > 0) {
          const defaultTimes = []
          for (let i = 0; i < option.times; i++) {
            const hour = 8 + i * 8 // 8 AM, 4 PM, 12 AM for three times daily
            defaultTimes.push(`${hour.toString().padStart(2, "0")}:00`)
          }
          updated.times = defaultTimes
        } else {
          updated.times = ["08:00"]
        }
      }

      return updated
    })
  }

  const handleTimeChange = (index: number, time: string) => {
    setFormData((prev) => ({
      ...prev,
      times: prev.times.map((t, i) => (i === index ? time : t)),
    }))
  }

  const handleSubmit = () => {
    const newReminder: MedicineReminder = {
      id: editingReminder?.id || Date.now().toString(),
      name: formData.name,
      dosage: formData.dosage,
      frequency: formData.frequency,
      times: formData.times,
      startDate: new Date(formData.startDate),
      endDate: formData.endDate ? new Date(formData.endDate) : undefined,
      notes: formData.notes,
      color: formData.color,
      createdAt: editingReminder?.createdAt || new Date(),
    }

    if (editingReminder) {
      setReminders((prev) => prev.map((r) => (r.id === editingReminder.id ? newReminder : r)))
    } else {
      setReminders((prev) => [...prev, newReminder])
    }

    resetForm()
  }

  const resetForm = () => {
    setFormData({
      name: "",
      dosage: "",
      frequency: "daily",
      times: ["08:00"],
      startDate: new Date().toISOString().split("T")[0],
      endDate: "",
      notes: "",
      color: medicineColors[Math.floor(Math.random() * medicineColors.length)],
    })
    setEditingReminder(null)
    setIsAddDialogOpen(false)
  }

  const handleEdit = (reminder: MedicineReminder) => {
    setFormData({
      name: reminder.name,
      dosage: reminder.dosage,
      frequency: reminder.frequency,
      times: reminder.times,
      startDate: reminder.startDate.toISOString().split("T")[0],
      endDate: reminder.endDate?.toISOString().split("T")[0] || "",
      notes: reminder.notes || "",
      color: reminder.color,
    })
    setEditingReminder(reminder)
    setIsAddDialogOpen(true)
  }

  const handleDelete = (id: string) => {
    setReminders((prev) => prev.filter((r) => r.id !== id))
    setDoseRecords((prev) => prev.filter((r) => r.reminderId !== id))
  }

  const markDoseTaken = (reminder: MedicineReminder, scheduledTime: Date) => {
    const newRecord: DoseRecord = {
      id: Date.now().toString(),
      reminderId: reminder.id,
      scheduledTime,
      takenTime: new Date(),
      status: "taken",
    }
    setDoseRecords((prev) => [...prev, newRecord])
  }

  const markDoseSkipped = (reminder: MedicineReminder, scheduledTime: Date) => {
    const newRecord: DoseRecord = {
      id: Date.now().toString(),
      reminderId: reminder.id,
      scheduledTime,
      status: "skipped",
    }
    setDoseRecords((prev) => [...prev, newRecord])
  }

  const upcomingDoses = getUpcomingDoses()
  const todaysDoses = upcomingDoses.filter((dose) => {
    const today = new Date()
    return dose.scheduledTime.toDateString() === today.toDateString()
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "taken":
        return "bg-green-100 text-green-800 dark:bg-green-950/20 dark:text-green-200"
      case "missed":
        return "bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-200"
      case "skipped":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-200"
      default:
        return "bg-blue-100 text-blue-800 dark:bg-blue-950/20 dark:text-blue-200"
    }
  }

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Medications</p>
                <p className="text-2xl font-bold">{reminders.length}</p>
              </div>
              <Pill className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Today's Doses</p>
                <p className="text-2xl font-bold">{todaysDoses.length}</p>
              </div>
              <Clock className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completed Today</p>
                <p className="text-2xl font-bold">
                  {todaysDoses.filter((dose) => dose.record?.status === "taken").length}
                </p>
              </div>
              <Check className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="today" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="today">Today's Schedule</TabsTrigger>
          <TabsTrigger value="medications">My Medications</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        {/* Today's Schedule */}
        <TabsContent value="today" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Today's Medication Schedule</h2>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Medication
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>{editingReminder ? "Edit Medication" : "Add New Medication"}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Medication Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleFormChange("name", e.target.value)}
                      placeholder="e.g., Aspirin"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="dosage">Dosage</Label>
                    <Input
                      id="dosage"
                      value={formData.dosage}
                      onChange={(e) => handleFormChange("dosage", e.target.value)}
                      placeholder="e.g., 100mg"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="frequency">Frequency</Label>
                    <Select value={formData.frequency} onValueChange={(value) => handleFormChange("frequency", value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {frequencyOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.frequency !== "as-needed" && (
                    <div className="grid gap-2">
                      <Label>Times</Label>
                      {formData.times.map((time, index) => (
                        <Input
                          key={index}
                          type="time"
                          value={time}
                          onChange={(e) => handleTimeChange(index, e.target.value)}
                        />
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div className="grid gap-2">
                      <Label htmlFor="startDate">Start Date</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => handleFormChange("startDate", e.target.value)}
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="endDate">End Date (Optional)</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={formData.endDate}
                        onChange={(e) => handleFormChange("endDate", e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="notes">Notes (Optional)</Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => handleFormChange("notes", e.target.value)}
                      placeholder="Special instructions..."
                      rows={2}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label>Color</Label>
                    <div className="flex gap-2">
                      {medicineColors.map((color) => (
                        <button
                          key={color}
                          type="button"
                          className={cn(
                            "h-8 w-8 rounded-full border-2",
                            formData.color === color ? "border-foreground" : "border-transparent",
                          )}
                          style={{ backgroundColor: color }}
                          onClick={() => handleFormChange("color", color)}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={handleSubmit} className="flex-1">
                      {editingReminder ? "Update" : "Add"} Medication
                    </Button>
                    <Button variant="outline" onClick={resetForm} className="bg-transparent">
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {todaysDoses.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Bell className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No medications scheduled for today</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Add your medications to start tracking your daily doses.
                </p>
                <Button onClick={() => setIsAddDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Medication
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {todaysDoses.map((dose, index) => {
                const isOverdue = dose.scheduledTime < new Date() && !dose.record
                const status = dose.record?.status || (isOverdue ? "missed" : "pending")

                return (
                  <Card
                    key={index}
                    className={cn(
                      "transition-all",
                      isOverdue && "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20",
                    )}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="h-4 w-4 rounded-full" style={{ backgroundColor: dose.reminder.color }} />
                          <div>
                            <h3 className="font-semibold">{dose.reminder.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {dose.reminder.dosage} •{" "}
                              {dose.scheduledTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(status)}>
                            {status === "taken" && <Check className="mr-1 h-3 w-3" />}
                            {status === "missed" && <AlertCircle className="mr-1 h-3 w-3" />}
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </Badge>

                          {!dose.record && (
                            <div className="flex gap-1">
                              <Button size="sm" onClick={() => markDoseTaken(dose.reminder, dose.scheduledTime)}>
                                <Check className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => markDoseSkipped(dose.reminder, dose.scheduledTime)}
                                className="bg-transparent"
                              >
                                Skip
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </TabsContent>

        {/* My Medications */}
        <TabsContent value="medications" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">My Medications</h2>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Medication
            </Button>
          </div>

          {reminders.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Pill className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No medications added yet</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Start by adding your first medication to track your doses.
                </p>
                <Button onClick={() => setIsAddDialogOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Medication
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {reminders.map((reminder) => (
                <Card key={reminder.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className="h-6 w-6 rounded-full mt-1" style={{ backgroundColor: reminder.color }} />
                        <div className="space-y-2">
                          <div>
                            <h3 className="text-lg font-semibold">{reminder.name}</h3>
                            <p className="text-muted-foreground">{reminder.dosage}</p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <Badge variant="secondary">
                              {frequencyOptions.find((f) => f.value === reminder.frequency)?.label}
                            </Badge>
                            {reminder.times.map((time, index) => (
                              <Badge key={index} variant="outline">
                                {time}
                              </Badge>
                            ))}
                          </div>

                          <div className="text-sm text-muted-foreground">
                            <p>Started: {reminder.startDate.toLocaleDateString()}</p>
                            {reminder.endDate && <p>Ends: {reminder.endDate.toLocaleDateString()}</p>}
                            {reminder.notes && <p>Notes: {reminder.notes}</p>}
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(reminder)}
                          className="bg-transparent"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm" variant="outline" className="bg-transparent">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Medication</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete {reminder.name}? This will also remove all associated
                                dose records.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(reminder.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* History */}
        <TabsContent value="history" className="space-y-4">
          <h2 className="text-xl font-semibold">Medication History</h2>

          {doseRecords.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <History className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No history yet</h3>
                <p className="text-muted-foreground text-center">
                  Your medication history will appear here as you track your doses.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {doseRecords
                .sort((a, b) => b.scheduledTime.getTime() - a.scheduledTime.getTime())
                .slice(0, 20)
                .map((record) => {
                  const reminder = reminders.find((r) => r.id === record.reminderId)
                  if (!reminder) return null

                  return (
                    <Card key={record.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="h-4 w-4 rounded-full" style={{ backgroundColor: reminder.color }} />
                            <div>
                              <h4 className="font-medium">{reminder.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                {reminder.dosage} • {record.scheduledTime.toLocaleDateString()} at{" "}
                                {record.scheduledTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                              </p>
                              {record.takenTime && (
                                <p className="text-xs text-muted-foreground">
                                  Taken at{" "}
                                  {record.takenTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                                </p>
                              )}
                            </div>
                          </div>
                          <Badge className={getStatusColor(record.status)}>
                            {record.status === "taken" && <Check className="mr-1 h-3 w-3" />}
                            {record.status === "missed" && <AlertCircle className="mr-1 h-3 w-3" />}
                            {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
