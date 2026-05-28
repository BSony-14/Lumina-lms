"use client"

import { useEffect, useState, useRef } from "react"
import {
  getCachedStudentProfile,
  getCurrentStudentProfile,
  profileFromSession,
  demoStudentProfile,
  type StudentProfile,
} from "@/lib/student-profile"
import { isSupabaseConfigured, supabase } from "@/lib/supabase"

// Stable initial state for SSR to avoid hydration mismatch
const initialProfile: StudentProfile = demoStudentProfile

export function useStudentProfile() {
  const [profile, setProfile] = useState<StudentProfile>(initialProfile)
  const [loading, setLoading] = useState(true)
  const [mounted, setMounted] = useState(false)
  const profileFetched = useRef(false)

  // Handle client-side mounting
  useEffect(() => {
    setMounted(true)
    setLoading(false) // Start with no loading since we have SSR placeholder
  }, [])

  useEffect(() => {
    if (!mounted || profileFetched.current) return
    profileFetched.current = true

    let active = true

    // Fetch current profile from Supabase or localStorage
    const fetchProfile = async () => {
      try {
        const currentProfile = await getCurrentStudentProfile()
        if (active) {
          setProfile(currentProfile)
        }
      } catch {
        if (active) {
          setProfile(getCachedStudentProfile())
        }
      }
    }

    fetchProfile()

    // Subscribe to auth state changes if Supabase is configured
    if (!isSupabaseConfigured || !supabase) {
      return () => {
        active = false
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setProfile(profileFromSession(session))
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [mounted])

  return { profile, loading }
}
