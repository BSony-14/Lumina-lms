"use client"

import Link from "next/link"
import { useEffect, useState, type ReactNode } from "react"
import { Moon, Sun, Sparkles, Zap, Users, BookOpen } from "lucide-react"
import { Button } from "@/components/ui/button"

interface AuthLayoutProps {
  children: ReactNode
  title: string
  subtitle: string
}

function FeatureItem({ icon: Icon, text }: { icon: typeof Zap; text: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 backdrop-blur-sm">
        <Icon className="h-4 w-4 text-white/90" />
      </div>
      <span className="text-sm text-white/80">{text}</span>
    </div>
  )
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  const [darkMode, setDarkMode] = useState(false)

  useEffect(() => {
    const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches
    setDarkMode(isDark)
    if (isDark) document.documentElement.classList.add("dark")
  }, [])

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev)
    document.documentElement.classList.toggle("dark")
  }

  return (
    <div className="flex min-h-screen flex-col bg-background lg:flex-row">
      {/* Left Panel - Brand/Feature Side */}
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-accent lg:flex lg:w-[44%] lg:flex-col lg:justify-between xl:w-[42%]">
        {/* Decorative background elements */}
        <div className="absolute inset-0">
          <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/5 blur-3xl" />
          <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
          {/* Grid pattern */}
          <svg className="h-full w-full opacity-[0.07]" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs>
              <pattern id="auth-grid" width="8" height="8" patternUnits="userSpaceOnUse">
                <path d="M 8 0 L 0 0 0 8" fill="none" stroke="white" strokeWidth="0.3" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#auth-grid)" />
          </svg>
          {/* Floating accent shapes */}
          <div className="absolute right-12 top-1/4 h-2 w-2 rounded-full bg-white/30 animate-pulse" />
          <div className="absolute left-1/4 bottom-1/3 h-3 w-3 rounded-full bg-white/20 animate-pulse" style={{ animationDelay: "1s" }} />
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm ring-1 ring-white/10">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <p className="text-xl font-semibold tracking-tight text-white">
              Lumina <span className="text-white/70">LMS</span>
            </p>
            <p className="text-[10px] font-medium uppercase tracking-widest text-white/50">
              AI-Powered Learning Platform
            </p>
          </div>
        </div>

        {/* Main headline */}
        <div className="relative z-10 space-y-6">
          <div className="space-y-3">
            <h1 className="text-3xl font-bold tracking-tight text-white xl:text-4xl leading-tight">
              Your AI-powered<br />learning companion
            </h1>
            <p className="text-sm leading-relaxed text-white/70 max-w-md">
              Personalized learning paths, real-time feedback, and intelligent recommendations — 
              all tailored to help you master AIML faster.
            </p>
          </div>

          {/* Feature list */}
          <div className="grid gap-3 pt-2">
            <FeatureItem icon={Zap} text="Adaptive learning powered by AI" />
            <FeatureItem icon={Users} text="Collaborate with your cohort" />
            <FeatureItem icon={BookOpen} text="Track progress across all courses" />
          </div>
        </div>

        {/* Social proof / Footer */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2">
              {["JD", "SK", "MR", "AL"].map((initials, i) => (
                <div
                  key={i}
                  className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-primary/50 bg-gradient-to-br from-white/20 to-white/10 text-[10px] font-medium text-white"
                >
                  {initials}
                </div>
              ))}
            </div>
            <span className="text-xs text-white/50">Join 2,400+ learners</span>
          </div>
          <p className="text-xs text-white/30">
            Built for the future of education
          </p>
        </div>
      </div>

      {/* Right Panel - Form Side */}
      <div className="relative flex flex-1 flex-col">
        {/* Mobile header */}
        <header className="flex items-center justify-between border-b border-border/60 px-5 py-4 lg:hidden">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight">
              Lumina <span className="text-primary/70">LMS</span>
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-lg"
            onClick={toggleDarkMode}
            aria-label="Toggle theme"
          >
            {darkMode ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </Button>
        </header>

        {/* Form content */}
        <main className="flex flex-1 items-center justify-center px-5 py-8 sm:px-8 sm:py-12">
          <div className="w-full max-w-[380px] space-y-7">
            {/* Form header */}
            <div className="space-y-1.5">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{subtitle}</p>
            </div>
            
            {/* Form fields */}
            {children}
          </div>
        </main>

        {/* Footer */}
        <footer className="hidden px-8 py-4 lg:block">
          <div className="flex items-center justify-between text-xs text-muted-foreground/60">
            <p>© 2025 Lumina LMS. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <button className="transition-colors hover:text-foreground">Privacy</button>
              <button className="transition-colors hover:text-foreground">Terms</button>
              <button className="transition-colors hover:text-foreground">Support</button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
