"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calendar } from "@/components/ui/calendar"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import {
  CalendarIcon,
  Clock,
  MapPin,
  User,
  Phone,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  Stethoscope,
  Building2,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface Hospital {
  id: string
  name: string
  address: string
  phone: string
}

interface Doctor {
  id: string
  name: string
  specialty: string
  hospitalId: string
  rating: number
  experience: string
  availableDays: string[]
}

interface TimeSlot {
  id: string
  time: string
  available: boolean
}

interface Appointment {
  id: string
  hospitalId: string
  hospitalName: string
  doctorId: string
  doctorName: string
  doctorSpecialty: string
  date: Date
  time: string
  patientName: string
  patientEmail: string
  patientPhone: string
  reason: string
  status: "confirmed" | "pending" | "cancelled"
  createdAt: Date
}

// Mock data
const mockHospitals: Hospital[] = [
  {
    id: "1",
    name: "City General Hospital",
    address: "123 Main St, Downtown, NY 10001",
    phone: "(555) 123-4567",
  },
  {
    id: "2",
    name: "St. Mary's Medical Center",
    address: "456 Oak Ave, Midtown, NY 10002",
    phone: "(555) 234-5678",
  },
  {
    id: "3",
    name: "Heart & Vascular Institute",
    address: "321 Cedar Blvd, West Side, NY 10004",
    phone: "(555) 456-7890",
  },
]

const mockDoctors: Doctor[] = [
  {
    id: "1",
    name: "Dr. Sarah Johnson",
    specialty: "Cardiology",
    hospitalId: "1",
    rating: 4.8,
    experience: "15 years",
    availableDays: ["Monday", "Tuesday", "Wednesday", "Friday"],
  },
  {
    id: "2",
    name: "Dr. Michael Chen",
    specialty: "Orthopedics",
    hospitalId: "1",
    rating: 4.6,
    experience: "12 years",
    availableDays: ["Tuesday", "Wednesday", "Thursday", "Saturday"],
  },
  {
    id: "3",
    name: "Dr. Emily Rodriguez",
    specialty: "Pediatrics",
    hospitalId: "2",
    rating: 4.9,
    experience: "10 years",
    availableDays: ["Monday", "Wednesday", "Thursday", "Friday"],
  },
  {
    id: "4",
    name: "Dr. James Wilson",
    specialty: "Cardiology",
    hospitalId: "3",
    rating: 4.7,
    experience: "20 years",
    availableDays: ["Monday", "Tuesday", "Thursday", "Friday"],
  },
]

const timeSlots: TimeSlot[] = [
  { id: "1", time: "9:00 AM", available: true },
  { id: "2", time: "9:30 AM", available: false },
  { id: "3", time: "10:00 AM", available: true },
  { id: "4", time: "10:30 AM", available: true },
  { id: "5", time: "11:00 AM", available: false },
  { id: "6", time: "11:30 AM", available: true },
  { id: "7", time: "2:00 PM", available: true },
  { id: "8", time: "2:30 PM", available: true },
  { id: "9", time: "3:00 PM", available: false },
  { id: "10", time: "3:30 PM", available: true },
  { id: "11", time: "4:00 PM", available: true },
  { id: "12", time: "4:30 PM", available: true },
]

export function AppointmentBooking() {
  const [currentStep, setCurrentStep] = useState(1)
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null)
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [selectedTime, setSelectedTime] = useState<string>("")
  const [patientInfo, setPatientInfo] = useState({
    name: "",
    email: "",
    phone: "",
    reason: "",
  })
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bookingComplete, setBookingComplete] = useState(false)

  // Load appointments from localStorage
  useEffect(() => {
    const savedAppointments = localStorage.getItem("medimate-appointments")
    if (savedAppointments) {
      const parsed = JSON.parse(savedAppointments)
      setAppointments(
        parsed.map((apt: any) => ({
          ...apt,
          date: new Date(apt.date),
          createdAt: new Date(apt.createdAt),
        })),
      )
    }
  }, [])

  const availableDoctors = selectedHospital
    ? mockDoctors.filter((doctor) => doctor.hospitalId === selectedHospital.id)
    : []

  const handleHospitalSelect = (hospital: Hospital) => {
    setSelectedHospital(hospital)
    setSelectedDoctor(null)
    setSelectedDate(undefined)
    setSelectedTime("")
  }

  const handleDoctorSelect = (doctor: Doctor) => {
    setSelectedDoctor(doctor)
    setSelectedDate(undefined)
    setSelectedTime("")
  }

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date)
    setSelectedTime("")
  }

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time)
  }

  const handlePatientInfoChange = (field: string, value: string) => {
    setPatientInfo((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    if (!selectedHospital || !selectedDoctor || !selectedDate || !selectedTime) return

    setIsSubmitting(true)

    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const newAppointment: Appointment = {
      id: Date.now().toString(),
      hospitalId: selectedHospital.id,
      hospitalName: selectedHospital.name,
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      doctorSpecialty: selectedDoctor.specialty,
      date: selectedDate,
      time: selectedTime,
      patientName: patientInfo.name,
      patientEmail: patientInfo.email,
      patientPhone: patientInfo.phone,
      reason: patientInfo.reason,
      status: "confirmed",
      createdAt: new Date(),
    }

    const updatedAppointments = [...appointments, newAppointment]
    setAppointments(updatedAppointments)

    // Save to localStorage
    localStorage.setItem("medimate-appointments", JSON.stringify(updatedAppointments))

    setIsSubmitting(false)
    setBookingComplete(true)
  }

  const resetBooking = () => {
    setCurrentStep(1)
    setSelectedHospital(null)
    setSelectedDoctor(null)
    setSelectedDate(undefined)
    setSelectedTime("")
    setPatientInfo({ name: "", email: "", phone: "", reason: "" })
    setBookingComplete(false)
  }

  const canProceedToStep = (step: number) => {
    switch (step) {
      case 2:
        return selectedHospital !== null
      case 3:
        return selectedHospital !== null && selectedDoctor !== null
      case 4:
        return selectedHospital !== null && selectedDoctor !== null && selectedDate !== undefined && selectedTime !== ""
      default:
        return true
    }
  }

  const isFormValid = () => {
    return patientInfo.name && patientInfo.email && patientInfo.phone && patientInfo.reason
  }

  if (bookingComplete) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="text-center py-12">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-4">Appointment Confirmed!</h2>
          <div className="space-y-2 text-muted-foreground mb-6">
            <p>
              <strong>Hospital:</strong> {selectedHospital?.name}
            </p>
            <p>
              <strong>Doctor:</strong> {selectedDoctor?.name} ({selectedDoctor?.specialty})
            </p>
            <p>
              <strong>Date:</strong> {selectedDate?.toLocaleDateString()}
            </p>
            <p>
              <strong>Time:</strong> {selectedTime}
            </p>
            <p>
              <strong>Patient:</strong> {patientInfo.name}
            </p>
          </div>
          <div className="space-y-2">
            <Button onClick={resetBooking} className="w-full">
              Book Another Appointment
            </Button>
            <Button
              variant="outline"
              onClick={() => (window.location.href = "/booking")}
              className="w-full bg-transparent"
            >
              View My Appointments
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Progress Steps */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium",
                    currentStep >= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                  )}
                >
                  {step}
                </div>
                <div className="ml-2 hidden sm:block">
                  <p
                    className={cn(
                      "text-sm font-medium",
                      currentStep >= step ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {step === 1 && "Hospital"}
                    {step === 2 && "Doctor"}
                    {step === 3 && "Date & Time"}
                    {step === 4 && "Patient Info"}
                  </p>
                </div>
                {step < 4 && (
                  <div className={cn("mx-4 h-0.5 w-12 sm:w-20", currentStep > step ? "bg-primary" : "bg-muted")} />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Booking Steps */}
      <Tabs value={currentStep.toString()} className="space-y-6">
        {/* Step 1: Hospital Selection */}
        <TabsContent value="1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Select Hospital
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                {mockHospitals.map((hospital) => (
                  <Card
                    key={hospital.id}
                    className={cn(
                      "cursor-pointer transition-all hover:shadow-md",
                      selectedHospital?.id === hospital.id && "ring-2 ring-primary",
                    )}
                    onClick={() => handleHospitalSelect(hospital)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <h3 className="font-semibold">{hospital.name}</h3>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            {hospital.address}
                          </div>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Phone className="h-4 w-4" />
                            {hospital.phone}
                          </div>
                        </div>
                        {selectedHospital?.id === hospital.id && <CheckCircle className="h-5 w-5 text-primary" />}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="flex justify-end">
                <Button onClick={() => setCurrentStep(2)} disabled={!canProceedToStep(2)}>
                  Next: Select Doctor
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Step 2: Doctor Selection */}
        <TabsContent value="2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Stethoscope className="h-5 w-5" />
                Select Doctor
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedHospital && (
                <div className="mb-4 p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Selected Hospital:</p>
                  <p className="font-medium">{selectedHospital.name}</p>
                </div>
              )}
              <div className="grid gap-4">
                {availableDoctors.map((doctor) => (
                  <Card
                    key={doctor.id}
                    className={cn(
                      "cursor-pointer transition-all hover:shadow-md",
                      selectedDoctor?.id === doctor.id && "ring-2 ring-primary",
                    )}
                    onClick={() => handleDoctorSelect(doctor)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <h3 className="font-semibold">{doctor.name}</h3>
                          <Badge variant="secondary">{doctor.specialty}</Badge>
                          <p className="text-sm text-muted-foreground">
                            {doctor.experience} experience • {doctor.rating} ⭐
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {doctor.availableDays.map((day) => (
                              <Badge key={day} variant="outline" className="text-xs">
                                {day}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        {selectedDoctor?.id === doctor.id && <CheckCircle className="h-5 w-5 text-primary" />}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(1)} className="bg-transparent">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button onClick={() => setCurrentStep(3)} disabled={!canProceedToStep(3)}>
                  Next: Select Date & Time
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Step 3: Date & Time Selection */}
        <TabsContent value="3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5" />
                Select Date & Time
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {selectedDoctor && (
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">Selected Doctor:</p>
                  <p className="font-medium">
                    {selectedDoctor.name} - {selectedDoctor.specialty}
                  </p>
                </div>
              )}

              <div className="grid gap-6 lg:grid-cols-2">
                <div>
                  <Label className="text-base font-medium mb-3 block">Select Date</Label>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={handleDateSelect}
                    disabled={(date) => date < new Date() || date < new Date("1900-01-01")}
                    className="rounded-md border"
                  />
                </div>

                {selectedDate && (
                  <div>
                    <Label className="text-base font-medium mb-3 block">Available Time Slots</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {timeSlots.map((slot) => (
                        <Button
                          key={slot.id}
                          variant={selectedTime === slot.time ? "default" : "outline"}
                          className={cn(
                            "h-12",
                            !slot.available && "opacity-50 cursor-not-allowed",
                            selectedTime !== slot.time && "bg-transparent",
                          )}
                          disabled={!slot.available}
                          onClick={() => handleTimeSelect(slot.time)}
                        >
                          <Clock className="mr-2 h-4 w-4" />
                          {slot.time}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(2)} className="bg-transparent">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button onClick={() => setCurrentStep(4)} disabled={!canProceedToStep(4)}>
                  Next: Patient Information
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Step 4: Patient Information */}
        <TabsContent value="4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Patient Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Booking Summary */}
              <div className="p-4 bg-muted rounded-lg space-y-2">
                <h3 className="font-medium mb-3">Appointment Summary</h3>
                <div className="grid gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Hospital:</span>
                    <span>{selectedHospital?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Doctor:</span>
                    <span>{selectedDoctor?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Specialty:</span>
                    <span>{selectedDoctor?.specialty}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Date:</span>
                    <span>{selectedDate?.toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Time:</span>
                    <span>{selectedTime}</span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Patient Form */}
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={patientInfo.name}
                    onChange={(e) => handlePatientInfoChange("name", e.target.value)}
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={patientInfo.email}
                    onChange={(e) => handlePatientInfoChange("email", e.target.value)}
                    placeholder="Enter your email address"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={patientInfo.phone}
                    onChange={(e) => handlePatientInfoChange("phone", e.target.value)}
                    placeholder="Enter your phone number"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="reason">Reason for Visit *</Label>
                  <Textarea
                    id="reason"
                    value={patientInfo.reason}
                    onChange={(e) => handlePatientInfoChange("reason", e.target.value)}
                    placeholder="Briefly describe the reason for your visit"
                    rows={3}
                  />
                </div>
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(3)} className="bg-transparent">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button onClick={handleSubmit} disabled={!isFormValid() || isSubmitting}>
                  {isSubmitting ? "Booking..." : "Confirm Appointment"}
                  <CheckCircle className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* My Appointments */}
      {appointments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>My Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {appointments.slice(-3).map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="space-y-1">
                    <p className="font-medium">{appointment.doctorName}</p>
                    <p className="text-sm text-muted-foreground">
                      {appointment.hospitalName} • {appointment.date.toLocaleDateString()} at {appointment.time}
                    </p>
                  </div>
                  <Badge variant={appointment.status === "confirmed" ? "default" : "secondary"}>
                    {appointment.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
