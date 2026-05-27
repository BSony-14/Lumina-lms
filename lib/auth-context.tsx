"use client"

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { useRouter, usePathname } from "next/navigation"
import { type Session, type User } from "@supabase/supabase-js"
import { supabase, isSupabaseConfigured } from "@/lib/supabase"
import {
  profileFromSession,
  type StudentProfile,
  demoStudentProfile,
} from "@/lib/student-profile"

interface AuthContextType {
  session: Session | null
  user: User | null
  profile: StudentProfile
  isLoading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<StudentProfile>(demoStudentProfile)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setIsLoading(false)
      return
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setProfile(profileFromSession(session))
      setIsLoading(false)
    })

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setProfile(profileFromSession(session))
    })

    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    // Check if we're on an auth page
    const isAuthPage = pathname === "/login" || pathname === "/signup"

    if (!isLoading) {
      if (!session && !isAuthPage) {
        // Redirect to login if not authenticated on protected pages
        const protectedPaths = ["/", "/assignments", "/certificates", "/courses", "/live-classes", "/progress", "/settings"]
        const isProtectedPath = protectedPaths.some(p => pathname === p || pathname.startsWith(p + "/"))
        if (isProtectedPath && pathname !== "/login") {
          router.push("/login")
        }
      } else if (session && isAuthPage) {
        // Redirect authenticated users to dashboard (/)
        router.push("/")
      }
    }
  }, [session, isLoading, pathname, router])

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut()
    }
    setSession(null)
    setUser(null)
    setProfile(demoStudentProfile)
    router.push("/login")
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        isLoading,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}