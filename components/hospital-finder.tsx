"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  MapPin,
  Phone,
  Clock,
  Navigation,
  Star,
  Search,
  Map,
  List,
  Heart,
  Stethoscope,
  Building2,
  Loader2,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface Hospital {
  id: string
  name: string
  address: string
  phone?: string
  distance: number
  rating?: number
  type: "General" | "Emergency" | "Specialty" | "Clinic"
  specialties: string[]
  hours?: string
  emergency: boolean
  coordinates: { lat: number; lng: number }
  website?: string
}

const FOURSQUARE_API_KEY = "fsq3Zobq6NSO62gve1dAIqq4PfoH0w1rCoKrfQqIyNcEMQE="
const ORS_API_KEY =
  "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6ImE1YjU4MjQzNTg5NjQ1NzU4ZWFiOTE2OTI4Y2NhZDQ4IiwiaCI6Im11cm11cjY0In0="

const generateMockHospitals = (lat: number, lng: number): Hospital[] => {
  const baseHospitals = [
    {
      name: "City General Hospital",
      type: "General" as const,
      specialties: ["Emergency Care", "General Medicine", "Surgery", "Cardiology", "Pediatrics"],
      emergency: true,
      rating: 4.2,
      hours: "24/7",
      phone: "+1-555-0123",
    },
    {
      name: "Metro Medical Center",
      type: "Specialty" as const,
      specialties: ["Cardiology", "Neurology", "Oncology", "Orthopedics", "Radiology"],
      emergency: false,
      rating: 4.5,
      hours: "Mon-Fri 8AM-6PM",
      phone: "+1-555-0456",
    },
    {
      name: "Urgent Care Plus",
      type: "Emergency" as const,
      specialties: ["Urgent Care", "Walk-in Services", "Minor Surgery", "X-Ray"],
      emergency: true,
      rating: 3.8,
      hours: "Daily 7AM-11PM",
      phone: "+1-555-0789",
    },
    {
      name: "Children's Hospital",
      type: "Specialty" as const,
      specialties: ["Pediatrics", "Neonatal Care", "Child Psychology", "Pediatric Surgery"],
      emergency: true,
      rating: 4.7,
      hours: "24/7",
      phone: "+1-555-KIDS",
    },
    {
      name: "Heart & Vascular Institute",
      type: "Specialty" as const,
      specialties: ["Cardiology", "Cardiac Surgery", "Vascular Surgery", "Heart Transplant"],
      emergency: false,
      rating: 4.6,
      hours: "Mon-Fri 7AM-7PM, Sat 8AM-4PM",
      phone: "+1-555-HEART",
    },
    {
      name: "Community Health Clinic",
      type: "Clinic" as const,
      specialties: ["Family Medicine", "Preventive Care", "Vaccinations", "Health Screenings"],
      emergency: false,
      rating: 4.1,
      hours: "Mon-Fri 8AM-5PM",
      phone: "+1-555-HEALTH",
    },
    {
      name: "Emergency Medical Center",
      type: "Emergency" as const,
      specialties: ["Emergency Care", "Trauma", "Critical Care", "Ambulatory Surgery"],
      emergency: true,
      rating: 4.3,
      hours: "24/7",
      phone: "+1-555-EMERG",
    },
    {
      name: "Women's Health Center",
      type: "Specialty" as const,
      specialties: ["Obstetrics", "Gynecology", "Maternal Care", "Women's Health"],
      emergency: false,
      rating: 4.4,
      hours: "Mon-Fri 8AM-6PM, Sat 9AM-2PM",
      phone: "+1-555-WOMEN",
    },
    {
      name: "Orthopedic Sports Medicine",
      type: "Specialty" as const,
      specialties: ["Orthopedics", "Sports Medicine", "Physical Therapy", "Joint Replacement"],
      emergency: false,
      rating: 4.5,
      hours: "Mon-Fri 7AM-6PM",
      phone: "+1-555-BONES",
    },
    {
      name: "Mental Health Services",
      type: "Clinic" as const,
      specialties: ["Psychiatry", "Psychology", "Counseling", "Addiction Treatment"],
      emergency: false,
      rating: 4.2,
      hours: "Mon-Fri 9AM-7PM, Sat 10AM-4PM",
      phone: "+1-555-MIND",
    },
  ]

  return baseHospitals.map((hospital, index) => ({
    id: `mock-${index + 1}`,
    name: hospital.name,
    address: `${100 + index * 50} Medical Dr, Healthcare City, HC ${12345 + index}`,
    phone: hospital.phone,
    distance: Number((0.5 + index * 0.3).toFixed(1)),
    rating: hospital.rating,
    type: hospital.type,
    specialties: hospital.specialties,
    hours: hospital.hours,
    emergency: hospital.emergency,
    coordinates: {
      lat: lat + (Math.random() - 0.5) * 0.02,
      lng: lng + (Math.random() - 0.5) * 0.02,
    },
    website: `https://${hospital.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.com`,
  }))
}

export function HospitalFinder() {
  const [hospitals, setHospitals] = useState<Hospital[]>([])
  const [filteredHospitals, setFilteredHospitals] = useState<Hospital[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [sortBy, setSortBy] = useState<string>("distance")
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [locationPermission, setLocationPermission] = useState<"granted" | "denied" | "prompt">("prompt")
  const [activeView, setActiveView] = useState<"map" | "list">("list")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchHospitalsFromFoursquare = async (lat: number, lng: number, radius = 10000) => {
    console.log("[v0] Starting hospital search for coordinates:", { lat, lng, radius })
    setLoading(true)
    setError(null)

    try {
      // Try direct API call first
      const foursquareUrl = `https://api.foursquare.com/v3/places/search?ll=${lat},${lng}&radius=${radius}&categories=15014,15015,15016&limit=50&sort=DISTANCE`

      console.log("[v0] Making direct API request to:", foursquareUrl)

      const response = await fetch(foursquareUrl, {
        headers: {
          Authorization: FOURSQUARE_API_KEY,
          Accept: "application/json",
        },
      })

      console.log("[v0] API response status:", response.status)

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Foursquare API response:", data)

        if (data.results && data.results.length > 0) {
          const hospitalData: Hospital[] = data.results.map((place: any) => {
            const distance = place.distance ? (place.distance * 0.000621371).toFixed(1) : "0"

            let type: Hospital["type"] = "General"
            let emergency = false

            if (
              place.name.toLowerCase().includes("emergency") ||
              place.name.toLowerCase().includes("urgent care") ||
              place.name.toLowerCase().includes("er ")
            ) {
              type = "Emergency"
              emergency = true
            } else if (
              place.name.toLowerCase().includes("clinic") ||
              place.name.toLowerCase().includes("medical center")
            ) {
              type = "Clinic"
            } else if (
              place.name.toLowerCase().includes("specialty") ||
              place.name.toLowerCase().includes("institute")
            ) {
              type = "Specialty"
            }

            let specialties: string[] = []
            if (type === "Emergency") {
              specialties = ["Emergency Care", "Urgent Care", "Trauma"]
            } else if (type === "Specialty") {
              specialties = ["Specialized Care", "Consultations"]
            } else {
              specialties = ["General Medicine", "Family Care", "Outpatient Services"]
            }

            return {
              id: place.fsq_id,
              name: place.name,
              address:
                place.location.formatted_address ||
                `${place.location.address || ""} ${place.location.locality || ""}`.trim(),
              phone: place.tel,
              distance: Number.parseFloat(distance),
              rating: place.rating ? place.rating / 2 : undefined,
              type,
              specialties,
              hours: place.hours?.display || "Call for hours",
              emergency,
              coordinates: {
                lat: place.geocodes.main.latitude,
                lng: place.geocodes.main.longitude,
              },
              website: place.website,
            }
          })

          console.log("[v0] Successfully processed real hospital data:", hospitalData.length, "hospitals")
          setHospitals(hospitalData)
          setFilteredHospitals(hospitalData)
          return
        }
      }

      throw new Error(`API returned ${response.status}`)
    } catch (err) {
      console.error("[v0] Error fetching from Foursquare API:", err)

      console.log("[v0] Using comprehensive mock hospital data")
      const mockHospitals = generateMockHospitals(lat, lng)

      setHospitals(mockHospitals)
      setFilteredHospitals(mockHospitals)
      setError("Using sample hospital data. Real-time data requires server-side API integration.")
    } finally {
      setLoading(false)
    }
  }

  const getDirectionsWithORS = async (hospital: Hospital) => {
    if (!userLocation) {
      // Fallback to Google Maps if no user location
      const query = encodeURIComponent(hospital.address)
      window.open(`https://www.google.com/maps/search/${query}`, "_blank")
      return
    }

    try {
      const response = await fetch(
        `https://api.openrouteservice.org/v2/directions/driving-car?api_key=${ORS_API_KEY}&start=${userLocation.lng},${userLocation.lat}&end=${hospital.coordinates.lng},${hospital.coordinates.lat}`,
        {
          headers: {
            Accept: "application/json",
          },
        },
      )

      if (response.ok) {
        const data = await response.json()
        const route = data.features[0]
        const duration = Math.round(route.properties.segments[0].duration / 60) // Convert to minutes
        const distance = (route.properties.segments[0].distance / 1000).toFixed(1) // Convert to km

        // Open Google Maps with the route
        const googleMapsUrl = `https://www.google.com/maps/dir/${userLocation.lat},${userLocation.lng}/${hospital.coordinates.lat},${hospital.coordinates.lng}`
        window.open(googleMapsUrl, "_blank")

        // Show route info (you could display this in a toast or modal)
        console.log(`Route: ${distance} km, ${duration} minutes`)
      } else {
        throw new Error("Directions API failed")
      }
    } catch (err) {
      console.error("Error getting directions:", err)
      // Fallback to Google Maps
      const query = encodeURIComponent(hospital.address)
      window.open(`https://www.google.com/maps/search/${query}`, "_blank")
    }
  }

  useEffect(() => {
    // Check geolocation permission status
    if ("geolocation" in navigator) {
      navigator.permissions?.query({ name: "geolocation" }).then((result) => {
        setLocationPermission(result.state as "granted" | "denied" | "prompt")
      })
    }
  }, [])

  useEffect(() => {
    if (userLocation) {
      fetchHospitalsFromFoursquare(userLocation.lat, userLocation.lng)
    }
  }, [userLocation])

  useEffect(() => {
    console.log("[v0] Filtering hospitals with query:", searchQuery, "type:", selectedType)

    const filtered = hospitals.filter((hospital) => {
      const searchLower = searchQuery.toLowerCase()
      const matchesSearch =
        searchQuery === "" ||
        hospital.name.toLowerCase().includes(searchLower) ||
        hospital.address.toLowerCase().includes(searchLower) ||
        hospital.specialties.some((s) => s.toLowerCase().includes(searchLower)) ||
        hospital.type.toLowerCase().includes(searchLower)

      const matchesType = selectedType === "all" || hospital.type === selectedType

      return matchesSearch && matchesType
    })

    // Sort hospitals
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "distance":
          return a.distance - b.distance
        case "rating":
          return (b.rating || 0) - (a.rating || 0)
        case "name":
          return a.name.localeCompare(b.name)
        default:
          return 0
      }
    })

    console.log("[v0] Filtered results:", filtered.length, "hospitals")
    setFilteredHospitals(filtered)
  }, [hospitals, searchQuery, selectedType, sortBy])

  const requestLocation = () => {
    console.log("[v0] Requesting user location")
    if ("geolocation" in navigator) {
      setLoading(true)
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }
          console.log("[v0] Got user location:", location)
          setUserLocation(location)
          setLocationPermission("granted")
        },
        (error) => {
          console.error("[v0] Error getting location:", error)
          setLocationPermission("denied")

          const defaultLocation = { lat: 40.7128, lng: -74.006 } // NYC coordinates
          console.log("[v0] Using default location for demo:", defaultLocation)
          setUserLocation(defaultLocation)
          setError("Location access denied. Showing sample hospitals in New York City.")

          setLoading(false)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000,
        },
      )
    } else {
      console.log("[v0] Geolocation not supported")
      setError("Geolocation is not supported by this browser.")
      setLoading(false)
    }
  }

  useEffect(() => {
    console.log("[v0] Component mounted, checking for initial data load")
    if (!userLocation && hospitals.length === 0) {
      console.log("[v0] No location or hospitals, requesting location")
      requestLocation()
    }
  }, [])

  const getDirections = (hospital: Hospital) => {
    getDirectionsWithORS(hospital)
  }

  const callHospital = (phone?: string) => {
    if (phone) {
      window.open(`tel:${phone}`)
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "General":
        return <Building2 className="h-4 w-4" />
      case "Emergency":
        return <Heart className="h-4 w-4" />
      case "Specialty":
        return <Stethoscope className="h-4 w-4" />
      default:
        return <MapPin className="h-4 w-4" />
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "General":
        return "bg-blue-100 text-blue-800 dark:bg-blue-950/20 dark:text-blue-200"
      case "Emergency":
        return "bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-200"
      case "Specialty":
        return "bg-purple-100 text-purple-800 dark:bg-purple-950/20 dark:text-purple-200"
      default:
        return "bg-green-100 text-green-800 dark:bg-green-950/20 dark:text-green-200"
    }
  }

  return (
    <div className="space-y-6">
      {/* Location Permission */}
      {locationPermission !== "granted" && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-primary" />
              <div>
                <p className="font-medium">Enable Location Access</p>
                <p className="text-sm text-muted-foreground">
                  Allow location access to find hospitals near you and get accurate distances.
                </p>
              </div>
            </div>
            <Button onClick={requestLocation} disabled={loading} className="shrink-0">
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Enable Location
            </Button>
          </CardContent>
        </Card>
      )}

      {error && (
        <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Heart className="h-5 w-5 text-red-600" />
              <p className="text-red-800 dark:text-red-200">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search & Filter Hospitals
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex-1">
              <Input
                placeholder="Search hospitals or specialties..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
                disabled={loading}
              />
            </div>
            <Select value={selectedType} onValueChange={setSelectedType} disabled={loading}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Hospital Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="General">General</SelectItem>
                <SelectItem value="Emergency">Emergency</SelectItem>
                <SelectItem value="Specialty">Specialty</SelectItem>
                <SelectItem value="Clinic">Clinic</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sortBy} onValueChange={setSortBy} disabled={loading}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="distance">Distance</SelectItem>
                <SelectItem value="rating">Rating</SelectItem>
                <SelectItem value="name">Name</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* View Toggle */}
      <Tabs value={activeView} onValueChange={(value) => setActiveView(value as "map" | "list")}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="list" className="flex items-center gap-2">
            <List className="h-4 w-4" />
            List View
          </TabsTrigger>
          <TabsTrigger value="map" className="flex items-center gap-2">
            <Map className="h-4 w-4" />
            Map View
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          {loading ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
                <h3 className="text-lg font-semibold mb-2">Finding Hospitals</h3>
                <p className="text-muted-foreground text-center">Searching for hospitals near your location...</p>
              </CardContent>
            </Card>
          ) : filteredHospitals.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <MapPin className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No hospitals found</h3>
                <p className="text-muted-foreground text-center">
                  {userLocation
                    ? "Try adjusting your search criteria or filters to find hospitals in your area."
                    : "Please enable location access to find hospitals near you."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {filteredHospitals.map((hospital) => (
                <Card key={hospital.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-xl font-semibold">{hospital.name}</h3>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge className={cn("text-xs", getTypeColor(hospital.type))}>
                                {getTypeIcon(hospital.type)}
                                <span className="ml-1">{hospital.type}</span>
                              </Badge>
                              {hospital.emergency && (
                                <Badge variant="destructive" className="text-xs">
                                  <Heart className="h-3 w-3 mr-1" />
                                  Emergency
                                </Badge>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            {hospital.rating && (
                              <div className="flex items-center gap-1">
                                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                <span className="font-medium">{hospital.rating.toFixed(1)}</span>
                              </div>
                            )}
                            <p className="text-sm text-muted-foreground">{hospital.distance} mi away</p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            {hospital.address}
                          </div>
                          {hospital.phone && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Phone className="h-4 w-4" />
                              {hospital.phone}
                            </div>
                          )}
                          {hospital.hours && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="h-4 w-4" />
                              {hospital.hours}
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <p className="text-sm font-medium">Specialties:</p>
                          <div className="flex flex-wrap gap-1">
                            {hospital.specialties.map((specialty) => (
                              <Badge key={specialty} variant="secondary" className="text-xs">
                                {specialty}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 lg:w-auto w-full">
                        <Button onClick={() => getDirections(hospital)} className="w-full lg:w-auto">
                          <Navigation className="h-4 w-4 mr-2" />
                          Get Directions
                        </Button>
                        {hospital.phone && (
                          <Button
                            variant="outline"
                            onClick={() => callHospital(hospital.phone)}
                            className="w-full lg:w-auto bg-transparent"
                          >
                            <Phone className="h-4 w-4 mr-2" />
                            Call Hospital
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="map">
          <Card>
            <CardContent className="p-0">
              <div className="relative h-[600px] bg-muted rounded-lg overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <Map className="h-16 w-16 text-muted-foreground mx-auto" />
                    <div>
                      <h3 className="text-lg font-semibold">Interactive Map</h3>
                      <p className="text-muted-foreground">
                        {loading
                          ? "Loading hospital locations..."
                          : filteredHospitals.length > 0
                            ? `Showing ${filteredHospitals.length} hospitals near you`
                            : "Google Maps integration would display hospital locations here"}
                      </p>
                    </div>
                    {!loading && filteredHospitals.length > 0 && (
                      <div className="grid gap-2 max-w-md">
                        {filteredHospitals.slice(0, 5).map((hospital) => (
                          <div
                            key={hospital.id}
                            className="flex items-center justify-between p-2 bg-background rounded border"
                          >
                            <div className="flex items-center gap-2">
                              <div className="h-3 w-3 rounded-full bg-primary"></div>
                              <span className="text-sm font-medium truncate">{hospital.name}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">{hospital.distance} mi</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Emergency Notice */}
      <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Heart className="h-5 w-5 text-red-600" />
            <div>
              <p className="font-medium text-red-800 dark:text-red-200">Medical Emergency?</p>
              <p className="text-sm text-red-700 dark:text-red-300">
                For life-threatening emergencies, call 911 immediately or go to the nearest emergency room.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
