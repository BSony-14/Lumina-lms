"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/auth/form-field"
import { useAuth } from "@/lib/auth-context"
import { isSupabaseConfigured, supabase } from "@/lib/supabase"

function validateName(name: string) {
  if (!name.trim()) return "Required"
  if (name.trim().length < 2) return "Must be at least 2 characters"
  return ""
}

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

export function SignupForm() {
  const router = useRouter()
  const { session } = useAuth()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<{
    name?: string
    email?: string
    password?: string
    terms?: string
    form?: string
  }>({})
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [confirmationNotice, setConfirmationNotice] = useState("")

  if (session) {
    router.push("/")
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    const nameError = validateName(name)
    const emailError = validateEmail(email)
    const passwordError = validatePassword(password)
    const termsError = acceptedTerms ? "" : "Please accept to continue"
    setErrors({
      name: nameError,
      email: emailError,
      password: passwordError,
      terms: termsError,
    })
    if (!nameError && !emailError && !passwordError && !termsError) {
      setLoading(true)
      setConfirmationNotice("")
      setErrors({})
      try {
        if (isSupabaseConfigured && supabase) {
          const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                name,
                role: "AIML Student",
              },
            },
          })
          if (error) throw new Error(error.message)
          setConfirmationNotice("Account created! Check your inbox to verify your email, then sign in.")
        } else {
          router.push("/")
        }
      } catch (error) {
        setErrors((prev) => ({
          ...prev,
          form: error instanceof Error ? error.message : "Something went wrong. Please try again.",
        }))
      } finally {
        setLoading(false)
      }
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <FormField
        id="name"
        label="Full name"
        placeholder="Your full name"
        value={name}
        onChange={setName}
        onBlur={() =>
          submitted && setErrors((prev) => ({ ...prev, name: validateName(name) }))
        }
        error={submitted ? errors.name : undefined}
        autoComplete="name"
      />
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
      <FormField
        id="password"
        label="Password"
        type="password"
        placeholder="Create a secure password"
        value={password}
        onChange={setPassword}
        onBlur={() =>
          submitted &&
          setErrors((prev) => ({ ...prev, password: validatePassword(password) }))
        }
        error={submitted ? errors.password : undefined}
        autoComplete="new-password"
      />

      {submitted && errors.form && (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3">
          <p className="text-sm text-destructive font-medium" role="alert">
            {errors.form}
          </p>
        </div>
      )}

      <div className="space-y-2">
        <label className="flex cursor-pointer items-start gap-2.5 text-sm">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-border text-primary accent-primary cursor-pointer"
          />
          <span className="text-muted-foreground leading-relaxed">
            I agree to the{" "}
            <span className="font-medium text-foreground underline-offset-2 hover:underline cursor-pointer">
              Terms of Service
            </span>{" "}
            and{" "}
            <span className="font-medium text-foreground underline-offset-2 hover:underline cursor-pointer">
              Privacy Policy
            </span>
          </span>
        </label>
        {submitted && errors.terms && (
          <p className="text-xs text-destructive font-medium" role="alert">
            {errors.terms}
          </p>
        )}
      </div>

      <Button 
        type="submit" 
        disabled={loading} 
        className="h-11 w-full text-sm font-medium shadow-sm transition-all hover:shadow-md active:scale-[0.99]"
      >
        {loading ? (
          <>
            <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent opacity-80" />
            Creating account...
          </>
        ) : (
          "Create free account"
        )}
      </Button>

      {confirmationNotice && (
        <div className="rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
          <p className="text-sm text-foreground/80" role="status">
            {confirmationNotice}
          </p>
        </div>
      )}

      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border/60" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background px-3 text-xs text-muted-foreground">
            Already a member?
          </span>
        </div>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        <span>Have an account?</span>{" "}
        <Link 
          href="/login" 
          className="font-semibold text-foreground underline-offset-2 hover:underline transition-all"
        >
          Sign in
        </Link>
      </p>
    </form>
  )
}
