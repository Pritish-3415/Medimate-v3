"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Send, Bot, User, AlertTriangle, Info, Phone } from "lucide-react"
import { cn } from "@/lib/utils"

interface Message {
  id: string
  type: "user" | "ai"
  content: string
  timestamp: Date
  analysis?: SymptomAnalysis
}

interface SymptomAnalysis {
  possibleConditions: Array<{
    name: string
    probability: "High" | "Medium" | "Low"
    description: string
  }>
  recommendations: string[]
  urgency: "Emergency" | "Urgent" | "Moderate" | "Low"
  disclaimer: string
}

// Dummy AI function - replace with real AI API integration
function analyzeSymptoms(symptoms: string): SymptomAnalysis {
  const commonConditions = [
    {
      name: "Common Cold",
      probability: "High" as const,
      description: "Viral infection affecting the upper respiratory tract",
    },
    {
      name: "Seasonal Allergies",
      probability: "Medium" as const,
      description: "Allergic reaction to environmental allergens",
    },
    {
      name: "Viral Gastroenteritis",
      probability: "Low" as const,
      description: "Stomach flu caused by viral infection",
    },
  ]

  const recommendations = [
    "Get plenty of rest and stay hydrated",
    "Consider over-the-counter medications for symptom relief",
    "Monitor symptoms and seek medical attention if they worsen",
    "Avoid contact with others to prevent spreading illness",
  ]

  // Simple keyword-based urgency assessment
  const emergencyKeywords = ["chest pain", "difficulty breathing", "severe headache", "blood"]
  const urgentKeywords = ["fever", "vomiting", "severe pain"]

  let urgency: "Emergency" | "Urgent" | "Moderate" | "Low" = "Low"

  if (emergencyKeywords.some((keyword) => symptoms.toLowerCase().includes(keyword))) {
    urgency = "Emergency"
  } else if (urgentKeywords.some((keyword) => symptoms.toLowerCase().includes(keyword))) {
    urgency = "Urgent"
  } else if (symptoms.length > 50) {
    urgency = "Moderate"
  }

  return {
    possibleConditions: commonConditions,
    recommendations,
    urgency,
    disclaimer:
      "This analysis is AI-generated and for informational purposes only. Please consult a healthcare professional for proper medical advice.",
  }
}

export function SymptomChecker() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "ai",
      content:
        "Hello! I'm your AI health assistant. Please describe your symptoms in detail, and I'll provide you with possible conditions and recommendations. Remember, this is not a substitute for professional medical advice.",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsAnalyzing(true)

    // Simulate AI processing delay
    setTimeout(() => {
      const analysis = analyzeSymptoms(userMessage.content)
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "ai",
        content: "I've analyzed your symptoms. Here's what I found:",
        timestamp: new Date(),
        analysis,
      }

      setMessages((prev) => [...prev, aiMessage])
      setIsAnalyzing(false)
    }, 2000)
  }

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "Emergency":
        return "bg-red-100 text-red-800 border-red-200 dark:bg-red-950/20 dark:text-red-200 dark:border-red-800"
      case "Urgent":
        return "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/20 dark:text-orange-200 dark:border-orange-800"
      case "Moderate":
        return "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-950/20 dark:text-yellow-200 dark:border-yellow-800"
      default:
        return "bg-green-100 text-green-800 border-green-200 dark:bg-green-950/20 dark:text-green-200 dark:border-green-800"
    }
  }

  const getProbabilityColor = (probability: string) => {
    switch (probability) {
      case "High":
        return "bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-200"
      case "Medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-200"
      default:
        return "bg-green-100 text-green-800 dark:bg-green-950/20 dark:text-green-200"
    }
  }

  return (
    <div className="space-y-6">
      {/* Chat Interface */}
      <Card className="h-[600px] flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            Symptom Analysis Chat
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <ScrollArea className="flex-1 pr-4">
            <div className="space-y-4">
              {messages.map((message) => (
                <div key={message.id} className="space-y-4">
                  <div className={cn("flex gap-3", message.type === "user" ? "justify-end" : "justify-start")}>
                    <div
                      className={cn(
                        "flex gap-3 max-w-[80%]",
                        message.type === "user" ? "flex-row-reverse" : "flex-row",
                      )}
                    >
                      <div
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                          message.type === "user"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {message.type === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                      </div>
                      <div
                        className={cn(
                          "rounded-lg px-4 py-2",
                          message.type === "user" ? "bg-primary text-primary-foreground" : "bg-muted",
                        )}
                      >
                        <p className="text-sm">{message.content}</p>
                        <p className="mt-1 text-xs opacity-70">{message.timestamp.toLocaleTimeString()}</p>
                      </div>
                    </div>
                  </div>

                  {/* Analysis Results */}
                  {message.analysis && (
                    <div className="ml-11 space-y-4">
                      {/* Urgency Level */}
                      <div className={cn("rounded-lg border p-4", getUrgencyColor(message.analysis.urgency))}>
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle className="h-4 w-4" />
                          <span className="font-semibold">Urgency Level: {message.analysis.urgency}</span>
                        </div>
                        {message.analysis.urgency === "Emergency" && (
                          <div className="flex items-center gap-2 mt-2">
                            <Phone className="h-4 w-4" />
                            <span className="text-sm">Consider calling emergency services: 911</span>
                          </div>
                        )}
                      </div>

                      {/* Possible Conditions */}
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-lg">Possible Conditions</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          {message.analysis.possibleConditions.map((condition, index) => (
                            <div key={index} className="space-y-2">
                              <div className="flex items-center justify-between">
                                <h4 className="font-medium">{condition.name}</h4>
                                <Badge className={getProbabilityColor(condition.probability)}>
                                  {condition.probability} Probability
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">{condition.description}</p>
                              {index < message.analysis.possibleConditions.length - 1 && <Separator />}
                            </div>
                          ))}
                        </CardContent>
                      </Card>

                      {/* Recommendations */}
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="text-lg">Recommendations</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <ul className="space-y-2">
                            {message.analysis.recommendations.map((rec, index) => (
                              <li key={index} className="flex items-start gap-2 text-sm">
                                <Info className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                                {rec}
                              </li>
                            ))}
                          </ul>
                        </CardContent>
                      </Card>

                      {/* Disclaimer */}
                      <div className="rounded-lg bg-muted p-4">
                        <p className="text-xs text-muted-foreground">{message.analysis.disclaimer}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {isAnalyzing && (
                <div className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="rounded-lg bg-muted px-4 py-2">
                    <div className="flex items-center gap-2">
                      <div className="flex space-x-1">
                        <div className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]"></div>
                        <div className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]"></div>
                        <div className="h-2 w-2 animate-bounce rounded-full bg-primary"></div>
                      </div>
                      <span className="text-sm text-muted-foreground">Analyzing symptoms...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <form onSubmit={handleSubmit} className="flex gap-2 mt-4">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your symptoms in detail..."
              disabled={isAnalyzing}
              className="flex-1"
            />
            <Button type="submit" disabled={isAnalyzing || !input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Quick Symptom Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Common Symptom Categories</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {[
              "Respiratory (cough, shortness of breath)",
              "Digestive (nausea, stomach pain)",
              "Neurological (headache, dizziness)",
              "Musculoskeletal (joint pain, muscle aches)",
              "Skin (rash, itching)",
              "Cardiovascular (chest pain, palpitations)",
              "Mental Health (anxiety, depression)",
              "General (fever, fatigue)",
            ].map((category) => (
              <Button
                key={category}
                variant="outline"
                className="h-auto p-3 text-left justify-start bg-transparent"
                onClick={() => setInput(category.split(" (")[0])}
              >
                <span className="text-sm">{category}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
