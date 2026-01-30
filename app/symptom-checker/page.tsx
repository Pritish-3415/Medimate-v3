import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { SymptomChecker } from "@/components/symptom-checker"

export default function SymptomCheckerPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 text-center">
            <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">AI Symptom Checker</h1>
            <p className="text-lg text-muted-foreground text-pretty">
              Describe your symptoms and get AI-powered analysis with possible conditions and recommendations.
            </p>
            <div className="mt-4 rounded-lg bg-amber-50 border border-amber-200 p-4 dark:bg-amber-950/20 dark:border-amber-800">
              <p className="text-sm text-amber-800 dark:text-amber-200">
                <strong>Medical Disclaimer:</strong> This tool is for informational purposes only and should not replace
                professional medical advice. Always consult with a healthcare provider for proper diagnosis and
                treatment.
              </p>
            </div>
          </div>
          <SymptomChecker />
        </div>
      </main>
      <Footer />
    </div>
  )
}
