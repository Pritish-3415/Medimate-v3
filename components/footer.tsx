import Link from "next/link"
import { Heart, Mail, Phone } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t bg-muted/50">
      <div className="container px-4 py-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Heart className="h-6 w-6 text-primary" />
              <span className="text-lg font-bold">MediMate V3</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Your trusted AI-powered healthcare assistant for better health management.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Quick Links</h3>
            <div className="space-y-2 text-sm">
              <Link href="/symptom-checker" className="block text-muted-foreground hover:text-primary">
                Symptom Checker
              </Link>
              <Link href="/hospital-finder" className="block text-muted-foreground hover:text-primary">
                Find Hospitals
              </Link>
              <Link href="/booking" className="block text-muted-foreground hover:text-primary">
                Book Appointment
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Features</h3>
            <div className="space-y-2 text-sm">
              <Link href="/reminders" className="block text-muted-foreground hover:text-primary">
                Medicine Reminders
              </Link>
              <Link href="/health-tips" className="block text-muted-foreground hover:text-primary">
                Health Tips
              </Link>
              <Link href="/contact" className="block text-muted-foreground hover:text-primary">
                Contact Hospital
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Emergency</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center space-x-2">
                <Phone className="h-4 w-4" />
                <span>Emergency: 911</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4" />
                <span>support@medimate.com</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 MediMate V3. All rights reserved. This is a demo application.</p>
        </div>
      </div>
    </footer>
  )
}
