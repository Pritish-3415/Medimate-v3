
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { MedicineReminders } from "@/components/medicine-reminders"

export default function RemindersPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container px-4 py-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 text-center">
            <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">Medicine Reminders</h1>
            <p className="text-lg text-muted-foreground text-pretty">
              Never miss a dose with smart medication reminders and tracking.
            </p>
          </div>
          <MedicineReminders />
        </div>
      </main>
      <Footer />
    </div>
  )
}
