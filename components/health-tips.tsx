"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Heart, Lightbulb, Bookmark, RefreshCw, Star, Calendar, TrendingUp, Activity, Apple, Moon } from "lucide-react"
import { cn } from "@/lib/utils"

interface HealthTip {
  id: string
  title: string
  content: string
  category: "nutrition" | "exercise" | "mental-health" | "sleep" | "prevention" | "general"
  difficulty: "easy" | "moderate" | "advanced"
  estimatedTime: string
  benefits: string[]
  createdAt: Date
  isBookmarked: boolean
  rating?: number
}

const tipCategories = [
  { value: "all", label: "All Categories", icon: Heart },
  { value: "nutrition", label: "Nutrition", icon: Apple },
  { value: "exercise", label: "Exercise", icon: Activity },
  { value: "mental-health", label: "Mental Health", icon: Heart },
  { value: "sleep", label: "Sleep", icon: Moon },
  { value: "prevention", label: "Prevention", icon: TrendingUp },
  { value: "general", label: "General Wellness", icon: Lightbulb },
]

// Mock AI-generated health tips
const generateHealthTip = (category?: string): HealthTip => {
  const tips = {
    nutrition: [
      {
        title: "Start Your Day with Protein",
        content:
          "Including 20-30 grams of protein in your breakfast can help stabilize blood sugar levels throughout the day and reduce cravings. Try eggs, Greek yogurt, or a protein smoothie.",
        benefits: ["Stable blood sugar", "Reduced cravings", "Better energy levels"],
        estimatedTime: "5 minutes",
        difficulty: "easy" as const,
      },
      {
        title: "Hydrate with Purpose",
        content:
          "Add a pinch of sea salt and lemon to your water for better hydration. This helps your body absorb water more effectively and provides essential electrolytes.",
        benefits: ["Better hydration", "Improved energy", "Enhanced nutrient absorption"],
        estimatedTime: "2 minutes",
        difficulty: "easy" as const,
      },
    ],
    exercise: [
      {
        title: "Micro-Workouts Throughout the Day",
        content:
          "Instead of one long workout, try 5-minute movement breaks every hour. Do squats, push-ups, or stretches. This can be more effective than a single 30-minute session.",
        benefits: ["Improved circulation", "Better focus", "Increased daily activity"],
        estimatedTime: "5 minutes",
        difficulty: "easy" as const,
      },
      {
        title: "Walking After Meals",
        content:
          "Take a 10-15 minute walk after eating to help regulate blood sugar and improve digestion. This simple habit can significantly impact your metabolic health.",
        benefits: ["Better digestion", "Blood sugar control", "Improved mood"],
        estimatedTime: "15 minutes",
        difficulty: "easy" as const,
      },
    ],
    "mental-health": [
      {
        title: "The 5-4-3-2-1 Grounding Technique",
        content:
          "When feeling anxious, identify 5 things you can see, 4 you can touch, 3 you can hear, 2 you can smell, and 1 you can taste. This helps bring you back to the present moment.",
        benefits: ["Reduced anxiety", "Improved focus", "Better emotional regulation"],
        estimatedTime: "3 minutes",
        difficulty: "easy" as const,
      },
      {
        title: "Gratitude Journaling",
        content:
          "Write down 3 specific things you're grateful for each morning. Be detailed about why you're grateful for each item. This practice rewires your brain for positivity.",
        benefits: ["Improved mood", "Better sleep", "Increased life satisfaction"],
        estimatedTime: "10 minutes",
        difficulty: "easy" as const,
      },
    ],
    sleep: [
      {
        title: "The 3-2-1 Sleep Rule",
        content:
          "Stop eating 3 hours before bed, stop working 2 hours before bed, and stop using screens 1 hour before bed. This helps your body prepare for quality sleep.",
        benefits: ["Better sleep quality", "Faster sleep onset", "More restful nights"],
        estimatedTime: "All evening",
        difficulty: "moderate" as const,
      },
      {
        title: "Cool Down Your Bedroom",
        content:
          "Keep your bedroom temperature between 65-68°F (18-20°C). A cooler environment signals to your body that it's time to sleep and improves sleep quality.",
        benefits: ["Deeper sleep", "Less night waking", "Better recovery"],
        estimatedTime: "Ongoing",
        difficulty: "easy" as const,
      },
    ],
    prevention: [
      {
        title: "Regular Health Screenings",
        content:
          "Schedule annual check-ups and age-appropriate screenings. Early detection is key to preventing serious health issues. Keep a health calendar to track appointments.",
        benefits: ["Early detection", "Peace of mind", "Better long-term health"],
        estimatedTime: "2-3 hours annually",
        difficulty: "easy" as const,
      },
      {
        title: "Hand Hygiene Mastery",
        content:
          "Wash your hands for 20 seconds with soap and warm water, especially before eating and after being in public spaces. This simple habit prevents most common illnesses.",
        benefits: ["Reduced illness", "Better immune health", "Protection of others"],
        estimatedTime: "20 seconds",
        difficulty: "easy" as const,
      },
    ],
    general: [
      {
        title: "Sunlight Exposure",
        content:
          "Get 10-15 minutes of morning sunlight within the first hour of waking. This helps regulate your circadian rhythm and improves mood and energy levels.",
        benefits: ["Better sleep cycle", "Improved mood", "Vitamin D production"],
        estimatedTime: "15 minutes",
        difficulty: "easy" as const,
      },
      {
        title: "Deep Breathing Practice",
        content:
          "Practice the 4-7-8 breathing technique: inhale for 4 counts, hold for 7, exhale for 8. Do this 3-4 times to activate your parasympathetic nervous system.",
        benefits: ["Reduced stress", "Lower blood pressure", "Better focus"],
        estimatedTime: "2 minutes",
        difficulty: "easy" as const,
      },
    ],
  }

  const categoryTips = category && category !== "all" ? tips[category as keyof typeof tips] : Object.values(tips).flat()
  const randomTip = categoryTips[Math.floor(Math.random() * categoryTips.length)]

  return {
    id: Date.now().toString() + Math.random(),
    ...randomTip,
    category: (category && category !== "all"
      ? category
      : Object.keys(tips).find((key) => tips[key as keyof typeof tips].includes(randomTip))) as HealthTip["category"],
    createdAt: new Date(),
    isBookmarked: false,
  }
}

export function HealthTips() {
  const [tips, setTips] = useState<HealthTip[]>([])
  const [bookmarkedTips, setBookmarkedTips] = useState<HealthTip[]>([])
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [isGenerating, setIsGenerating] = useState(false)

  // Load bookmarked tips from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("medimate-bookmarked-tips")
    if (saved) {
      const parsed = JSON.parse(saved)
      setBookmarkedTips(
        parsed.map((tip: any) => ({
          ...tip,
          createdAt: new Date(tip.createdAt),
        })),
      )
    }

    // Generate initial tips
    const initialTips = Array.from({ length: 6 }, () => generateHealthTip())
    setTips(initialTips)
  }, [])

  // Save bookmarked tips to localStorage
  useEffect(() => {
    localStorage.setItem("medimate-bookmarked-tips", JSON.stringify(bookmarkedTips))
  }, [bookmarkedTips])

  const generateNewTip = async () => {
    setIsGenerating(true)

    // Simulate AI generation delay
    await new Promise((resolve) => setTimeout(resolve, 1500))

    const newTip = generateHealthTip(selectedCategory)
    setTips((prev) => [newTip, ...prev.slice(0, 9)]) // Keep only 10 most recent

    setIsGenerating(false)
  }

  const toggleBookmark = (tip: HealthTip) => {
    if (tip.isBookmarked) {
      setBookmarkedTips((prev) => prev.filter((t) => t.id !== tip.id))
      setTips((prev) => prev.map((t) => (t.id === tip.id ? { ...t, isBookmarked: false } : t)))
    } else {
      const bookmarkedTip = { ...tip, isBookmarked: true }
      setBookmarkedTips((prev) => [bookmarkedTip, ...prev])
      setTips((prev) => prev.map((t) => (t.id === tip.id ? bookmarkedTip : t)))
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 text-green-800 dark:bg-green-950/20 dark:text-green-200"
      case "moderate":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-950/20 dark:text-yellow-200"
      case "advanced":
        return "bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-950/20 dark:text-gray-200"
    }
  }

  const getCategoryColor = (category: string) => {
    const colors = {
      nutrition: "bg-orange-100 text-orange-800 dark:bg-orange-950/20 dark:text-orange-200",
      exercise: "bg-blue-100 text-blue-800 dark:bg-blue-950/20 dark:text-blue-200",
      "mental-health": "bg-purple-100 text-purple-800 dark:bg-purple-950/20 dark:text-purple-200",
      sleep: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/20 dark:text-indigo-200",
      prevention: "bg-red-100 text-red-800 dark:bg-red-950/20 dark:text-red-200",
      general: "bg-green-100 text-green-800 dark:bg-green-950/20 dark:text-green-200",
    }
    return colors[category as keyof typeof colors] || colors.general
  }

  const filteredTips = selectedCategory === "all" ? tips : tips.filter((tip) => tip.category === selectedCategory)

  return (
    <div className="space-y-6">
      {/* Daily Tip Generator */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-6 w-6 text-primary" />
            AI Health Tip Generator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {tipCategories.map((category) => (
                  <SelectItem key={category.value} value={category.value}>
                    <div className="flex items-center gap-2">
                      <category.icon className="h-4 w-4" />
                      {category.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={generateNewTip} disabled={isGenerating} className="w-full sm:w-auto">
              {isGenerating ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Generate New Tip
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="daily-tips" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="daily-tips">Daily Tips</TabsTrigger>
          <TabsTrigger value="bookmarked">Bookmarked ({bookmarkedTips.length})</TabsTrigger>
        </TabsList>

        {/* Daily Tips */}
        <TabsContent value="daily-tips" className="space-y-4">
          {filteredTips.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Lightbulb className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No tips yet</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Generate your first AI-powered health tip to get started.
                </p>
                <Button onClick={generateNewTip}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Generate First Tip
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {filteredTips.map((tip) => (
                <Card key={tip.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <CardTitle className="text-lg">{tip.title}</CardTitle>
                        <div className="flex flex-wrap gap-2">
                          <Badge className={getCategoryColor(tip.category)}>
                            {tipCategories.find((c) => c.value === tip.category)?.label}
                          </Badge>
                          <Badge className={getDifficultyColor(tip.difficulty)}>{tip.difficulty}</Badge>
                          <Badge variant="outline">
                            <Calendar className="mr-1 h-3 w-3" />
                            {tip.estimatedTime}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => toggleBookmark(tip)}
                        className={cn("shrink-0", tip.isBookmarked && "text-yellow-500 hover:text-yellow-600")}
                      >
                        <Bookmark className={cn("h-4 w-4", tip.isBookmarked && "fill-current")} />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground leading-relaxed">{tip.content}</p>

                    <div>
                      <h4 className="font-medium mb-2 flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        Benefits
                      </h4>
                      <ul className="space-y-1">
                        {tip.benefits.map((benefit, index) => (
                          <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      Generated on {tip.createdAt.toLocaleDateString()}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Bookmarked Tips */}
        <TabsContent value="bookmarked" className="space-y-4">
          {bookmarkedTips.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Bookmark className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No bookmarked tips yet</h3>
                <p className="text-muted-foreground text-center">
                  Bookmark your favorite health tips to save them for later reference.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {bookmarkedTips.map((tip) => (
                <Card key={tip.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <CardTitle className="text-lg">{tip.title}</CardTitle>
                        <div className="flex flex-wrap gap-2">
                          <Badge className={getCategoryColor(tip.category)}>
                            {tipCategories.find((c) => c.value === tip.category)?.label}
                          </Badge>
                          <Badge className={getDifficultyColor(tip.difficulty)}>{tip.difficulty}</Badge>
                          <Badge variant="outline">
                            <Calendar className="mr-1 h-3 w-3" />
                            {tip.estimatedTime}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => toggleBookmark(tip)}
                        className="shrink-0 text-yellow-500 hover:text-yellow-600"
                      >
                        <Bookmark className="h-4 w-4 fill-current" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground leading-relaxed">{tip.content}</p>

                    <div>
                      <h4 className="font-medium mb-2 flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        Benefits
                      </h4>
                      <ul className="space-y-1">
                        {tip.benefits.map((benefit, index) => (
                          <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      Bookmarked on {tip.createdAt.toLocaleDateString()}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
