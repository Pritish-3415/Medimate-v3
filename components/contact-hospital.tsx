"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Phone, Mail, MapPin, Clock, Send, CheckCircle, Building2, MessageSquare } from "lucide-react"

interface Hospital {
  id: string
  name: string
  address: string
  phone: string
  email: string
  website: string
  departments: string[]
  hours: string
  emergencyPhone: string
}

const mockHospitals: Hospital[] = [
  {
    id: "1",
    name: "City General Hospital",
    address: "123 Main St, Downtown, NY 10001",
    phone: "(555) 123-4567",
    email: "info@citygeneral.com",
    website: "www.citygeneral.com",
    departments: ["Emergency", "Cardiology", "Orthopedics", "Pediatrics", "Surgery"],
    hours: "24/7",
    emergencyPhone: "(555) 123-9999",
  },
  {
    id: "2",
    name: "St. Mary's Medical Center",
    address: "456 Oak Ave, Midtown, NY 10002",
    phone: "(555) 234-5678",
    email: "contact@stmarys.com",
    website: "www.stmarys.com",
    departments: ["Maternity", "Surgery", "Oncology", "Neurology", "Radiology"],
    hours: "24/7",
    emergencyPhone: "(555) 234-9999",
  },
  {
    id: "3",
    name: "Metro Emergency Clinic",
    address: "789 Pine St, Uptown, NY 10003",
    phone: "(555) 345-6789",
    email: "help@metroemergency.com",
    website: "www.metroemergency.com",
    departments: ["Emergency", "Urgent Care", "X-Ray", "Lab Services"],
    hours: "6 AM - 12 AM",
    emergencyPhone: "(555) 345-9999",
  },
  {
    id: "4",
    name: "Heart & Vascular Institute",
    address: "321 Cedar Blvd, West Side, NY 10004",
    phone: "(555) 456-7890",
    email: "info@heartvascular.com",
    website: "www.heartvascular.com",
    departments: ["Cardiology", "Vascular Surgery", "Cardiac Rehabilitation"],
    hours: "8 AM - 6 PM",
    emergencyPhone: "(555) 456-9999",
  },
]

export function ContactHospital() {
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null)
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    phone: "",
    department: "",
    subject: "",
    message: "",
    urgency: "normal",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)

  const handleFormChange = (field: string, value: string) => {
    setContactForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleCall = (phone: string) => {
    window.open(`tel:${phone}`)
  }

  const handleEmail = (email: string, subject?: string) => {
    const mailtoUrl = `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`
    window.open(mailtoUrl)
  }

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedHospital) return

    setIsSubmitting(true)

    // Simulate EmailJS integration
    await new Promise((resolve) => setTimeout(resolve, 2000))

    console.log("Contact form submitted:", {
      hospital: selectedHospital.name,
      ...contactForm,
    })

    setIsSubmitting(false)
    setSubmitSuccess(true)

    // Reset form after success
    setTimeout(() => {
      setSubmitSuccess(false)
      setContactForm({
        name: "",
        email: "",
        phone: "",
        department: "",
        subject: "",
        message: "",
        urgency: "normal",
      })
    }, 3000)
  }

  const isFormValid = () => {
    return contactForm.name && contactForm.email && contactForm.subject && contactForm.message && selectedHospital
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="quick-contact" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="quick-contact">Quick Contact</TabsTrigger>
          <TabsTrigger value="contact-form">Contact Form</TabsTrigger>
        </TabsList>

        {/* Quick Contact */}
        <TabsContent value="quick-contact" className="space-y-6">
          <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <Phone className="h-6 w-6 text-red-600" />
                <h3 className="text-lg font-semibold text-red-800 dark:text-red-200">Emergency Contacts</h3>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <Button onClick={() => handleCall("911")} className="bg-red-600 hover:bg-red-700 text-white h-12">
                  <Phone className="mr-2 h-5 w-5" />
                  Emergency: 911
                </Button>
                <Button
                  onClick={() => handleCall("988")}
                  variant="outline"
                  className="border-red-300 text-red-700 hover:bg-red-100 dark:border-red-700 dark:text-red-300 h-12 bg-transparent"
                >
                  <Phone className="mr-2 h-5 w-5" />
                  Crisis Hotline: 988
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6">
            {mockHospitals.map((hospital) => (
              <Card key={hospital.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Building2 className="h-5 w-5" />
                        {hospital.name}
                      </CardTitle>
                      <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          {hospital.address}
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {hospital.hours}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Departments</h4>
                    <div className="flex flex-wrap gap-1">
                      {hospital.departments.map((dept) => (
                        <Badge key={dept} variant="secondary" className="text-xs">
                          {dept}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <Button onClick={() => handleCall(hospital.phone)} className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      Call Main
                    </Button>
                    <Button
                      onClick={() => handleCall(hospital.emergencyPhone)}
                      variant="outline"
                      className="flex items-center gap-2 border-red-300 text-red-700 hover:bg-red-50 dark:border-red-700 dark:text-red-300 bg-transparent"
                    >
                      <Phone className="h-4 w-4" />
                      Emergency
                    </Button>
                    <Button
                      onClick={() => handleEmail(hospital.email, `Inquiry about ${hospital.name}`)}
                      variant="outline"
                      className="flex items-center gap-2 bg-transparent"
                    >
                      <Mail className="h-4 w-4" />
                      Email
                    </Button>
                    <Button
                      onClick={() => window.open(`https://${hospital.website}`, "_blank")}
                      variant="outline"
                      className="flex items-center gap-2 bg-transparent"
                    >
                      <MessageSquare className="h-4 w-4" />
                      Website
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Contact Form */}
        <TabsContent value="contact-form" className="space-y-6">
          {submitSuccess ? (
            <Card>
              <CardContent className="text-center py-12">
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-6" />
                <h2 className="text-2xl font-bold mb-4">Message Sent Successfully!</h2>
                <p className="text-muted-foreground mb-6">
                  Your message has been sent to {selectedHospital?.name}. They will contact you within 24 hours.
                </p>
                <Button onClick={() => setSubmitSuccess(false)}>Send Another Message</Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Send a Message to Hospital</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitForm} className="space-y-6">
                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="hospital">Select Hospital *</Label>
                      <Select
                        value={selectedHospital?.id || ""}
                        onValueChange={(value) => {
                          const hospital = mockHospitals.find((h) => h.id === value)
                          setSelectedHospital(hospital || null)
                        }}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a hospital" />
                        </SelectTrigger>
                        <SelectContent>
                          {mockHospitals.map((hospital) => (
                            <SelectItem key={hospital.id} value={hospital.id}>
                              {hospital.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {selectedHospital && (
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-sm text-muted-foreground">Selected Hospital:</p>
                        <p className="font-medium">{selectedHospital.name}</p>
                        <p className="text-sm text-muted-foreground">{selectedHospital.address}</p>
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="grid gap-2">
                        <Label htmlFor="name">Full Name *</Label>
                        <Input
                          id="name"
                          value={contactForm.name}
                          onChange={(e) => handleFormChange("name", e.target.value)}
                          placeholder="Enter your full name"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="email">Email Address *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={contactForm.email}
                          onChange={(e) => handleFormChange("email", e.target.value)}
                          placeholder="Enter your email"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="grid gap-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={contactForm.phone}
                          onChange={(e) => handleFormChange("phone", e.target.value)}
                          placeholder="Enter your phone number"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="department">Department</Label>
                        <Select
                          value={contactForm.department}
                          onValueChange={(value) => handleFormChange("department", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select department" />
                          </SelectTrigger>
                          <SelectContent>
                            {selectedHospital?.departments.map((dept) => (
                              <SelectItem key={dept} value={dept}>
                                {dept}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="grid gap-2">
                        <Label htmlFor="subject">Subject *</Label>
                        <Input
                          id="subject"
                          value={contactForm.subject}
                          onChange={(e) => handleFormChange("subject", e.target.value)}
                          placeholder="Brief subject of your inquiry"
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="urgency">Urgency Level</Label>
                        <Select
                          value={contactForm.urgency}
                          onValueChange={(value) => handleFormChange("urgency", value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="low">Low - General inquiry</SelectItem>
                            <SelectItem value="normal">Normal - Standard request</SelectItem>
                            <SelectItem value="high">High - Urgent matter</SelectItem>
                            <SelectItem value="emergency">Emergency - Immediate attention</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="message">Message *</Label>
                      <Textarea
                        id="message"
                        value={contactForm.message}
                        onChange={(e) => handleFormChange("message", e.target.value)}
                        placeholder="Please describe your inquiry in detail..."
                        rows={5}
                      />
                    </div>

                    {contactForm.urgency === "emergency" && (
                      <div className="p-4 bg-red-50 border border-red-200 rounded-lg dark:bg-red-950/20 dark:border-red-800">
                        <div className="flex items-center gap-2 text-red-800 dark:text-red-200">
                          <Phone className="h-5 w-5" />
                          <p className="font-medium">For medical emergencies, please call 911 immediately.</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <Button type="submit" disabled={!isFormValid() || isSubmitting} className="w-full">
                    {isSubmitting ? (
                      "Sending Message..."
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Send Message
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
