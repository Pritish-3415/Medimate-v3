import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { HealthTips } from "@/components/health-tips"

export default function HealthTipsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container px-4 py-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 text-center">
            <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">AI Health Tips</h1>
            <p className="text-lg text-muted-foreground text-pretty">
              Get personalized AI-generated health tips and wellness recommendations daily.
            </p>
          </div>
          <HealthTips />
        </div>
      </main>
      <Footer />
    </div>
  )
}
