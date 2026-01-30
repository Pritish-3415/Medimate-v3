import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { AppointmentBooking } from "@/components/appointment-booking"

export default function BookingPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 text-center">
            <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">Book an Appointment</h1>
            <p className="text-lg text-muted-foreground text-pretty">
              Schedule appointments with doctors and specialists at your preferred hospitals.
            </p>
          </div>
          <AppointmentBooking />
        </div>
      </main>
      <Footer />
    </div>
  )
}
