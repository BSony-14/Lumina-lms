import { getCachedStudentProfile, saveStudentProfile } from "@/lib/student-profile"

const STORAGE_KEY = "lumina-lms-engagement"

type EngagementStore = {
  reminders: Record<string, boolean>
  lastVisitDate?: string
}

// Safe to call during SSR - returns empty store
function createEmptyStore(): EngagementStore {
  return { reminders: {} }
}

function readStore(): EngagementStore {
  if (typeof window === "undefined") return createEmptyStore()
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? (JSON.parse(stored) as EngagementStore) : createEmptyStore()
  } catch {
    return createEmptyStore()
  }
}

function writeStore(store: EngagementStore) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
}

// Returns empty reminders for SSR to avoid hydration mismatch
export function getReminderStates(): Record<string, boolean> {
  return readStore().reminders
}

// Safe version that always returns empty during SSR
export function getReminderStatesForSSR(): Record<string, boolean> {
  return createEmptyStore().reminders
}

export function toggleReminder(id: string) {
  const store = readStore()
  const reminders = {
    ...store.reminders,
    [id]: !store.reminders[id],
  }
  writeStore({ ...store, reminders })
  return reminders
}

function getTodayDate(): string {
  return new Date().toISOString().slice(0, 10)
}

export function recordLearnerActivity() {
  if (typeof window === "undefined") return
  
  const profile = getCachedStudentProfile()
  const currentDate = getTodayDate()
  if (profile.streak.lastActiveDate === currentDate) return profile.streak

  const updatedStreak = {
    ...profile.streak,
    current: profile.streak.current + 1,
    lastActiveDate: currentDate,
  }

  void saveStudentProfile({
    ...profile,
    streak: updatedStreak,
  })

  writeStore({ ...readStore(), lastVisitDate: currentDate })
  return updatedStreak
}
