import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ContactHospital } from "@/components/contact-hospital"

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container px-4 py-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 text-center">
            <h1 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">Contact Hospitals</h1>
            <p className="text-lg text-muted-foreground text-pretty">
              Directly contact hospitals via phone, email, or our integrated contact forms.
            </p>
          </div>
          <ContactHospital />
        </div>
      </main>
      <Footer />
    </div>
  )
}
