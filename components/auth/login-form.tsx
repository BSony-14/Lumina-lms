"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { FormField } from "@/components/auth/form-field"
import { useAuth } from "@/lib/auth-context"
import { isSupabaseConfigured, supabase } from "@/lib/supabase"

function validateEmail(email: string) {
  if (!email.trim()) return "Required"
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email"
  return ""
}

function validatePassword(password: string) {
  if (!password) return "Required"
  if (password.length < 6) return "Must be at least 6 characters"
  return ""
}

export function LoginForm() {
  const router = useRouter()
  const { session } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  if (session) {
    router.push("/")
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    const emailError = validateEmail(email)
    const passwordError = validatePassword(password)
    setErrors({ email: emailError, password: passwordError })
    if (!emailError && !passwordError) {
      setLoading(true)
      setErrors({})
      try {
        if (isSupabaseConfigured && supabase) {
          const { error } = await supabase.auth.signInWithPassword({ email, password })
          if (error) throw new Error(error.message)
          router.push("/")
        } else {
          router.push("/")
        }
      } catch (error) {
        setErrors((prev) => ({
          ...prev,
          form: error instanceof Error ? error.message : "Invalid email or password. Try again.",
        }))
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <FormField
        id="email"
        label="Email address"
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={setEmail}
        onBlur={() =>
          submitted && setErrors((prev) => ({ ...prev, email: validateEmail(email) }))
        }
        error={submitted ? errors.email : undefined}
        autoComplete="email"
      />

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password" className="text-sm font-medium">Password</Label>
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-primary/80 hover:text-primary transition-colors"
          >
            Forgot password?
          </Link>
        </div>
        <Input
          id="password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() =>
            submitted &&
            setErrors((prev) => ({ ...prev, password: validatePassword(password) }))
          }
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          className={cn(
            "h-11 text-sm",
            submitted && errors.password && "border-destructive/60 focus-visible:ring-destructive/20"
          )}
        />
        {submitted && errors.password && (
          <p className="text-xs text-destructive font-medium" role="alert">
            {errors.password}
          </p>
        )}
      </div>

      {submitted && errors.form && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3">
          <p className="text-sm text-destructive font-medium" role="alert">
            {errors.form}
          </p>
        </div>
      )}

      <Button 
        type="submit" 
        disabled={loading} 
        className="h-11 w-full text-sm font-medium shadow-sm transition-all hover:shadow-md active:scale-[0.99]"
      >
        {loading ? (
          <>
            <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent opacity-80" />
            Signing in...
          </>
        ) : (
          "Continue"
        )}
      </Button>

      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border/60" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background px-3 text-xs text-muted-foreground">
            New to Lumina?
          </span>
        </div>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        <span>Don&apos;t have an account?</span>{" "}
        <Link 
          href="/signup" 
          className="font-semibold text-foreground underline-offset-2 hover:underline transition-all"
        >
          Create one free
        </Link>
      </p>
    </form>
  )
}
