import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { HospitalFinder } from "@/components/hospital-finder"

export default function HospitalFinderPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container px-4 py-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">Find Nearby Hospitals</h1>
            <p className="text-lg text-muted-foreground text-pretty">
              Locate hospitals and medical facilities near you with real-time directions and contact information.
            </p>
          </div>
          <HospitalFinder />
        </div>
      </main>
      <Footer />
    </div>
  )
}
