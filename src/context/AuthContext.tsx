import React, { createContext, useContext, useState, useEffect } from 'react'
import { getLocalRuns } from '../lib/historyService'

export interface UserProfile {
  id: string
  name: string
  email: string
  role: string
  organization: string
  isGuest: boolean
  avatarUrl?: string
  specialization: string
}

interface AuthContextType {
  user: UserProfile | null
  isAuthenticated: boolean
  isGuest: boolean
  loginAsGuest: (customRole?: string) => void
  loginAsResearcher: (name: string, email: string, organization?: string) => void
  logout: () => void
  switchPersona: (persona: 'scientist' | 'logistics' | 'treaty' | 'student') => void
}

const AUTH_STORAGE_KEY = 'polaris_auth_session_v1'

const DEFAULT_GUEST_USER: UserProfile = {
  id: 'guest-investigator-rajesh-sharma',
  name: 'Dr. Rajesh Sharma',
  email: 'rajesh.sharma@ncpor.gov.in',
  role: 'Lead Cryosphere Investigator (Demo Guest)',
  organization: 'National Centre for Polar and Ocean Research (NCPOR), MoES',
  isGuest: true,
  specialization: 'Glaciology & Antarctic Atmospheric Physics',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80',
}

const PERSONAS: Record<'scientist' | 'logistics' | 'treaty' | 'student', Partial<UserProfile>> = {
  scientist: {
    name: 'Dr. Rajesh Sharma',
    role: 'Lead Atmospheric & Cryosphere Scientist',
    organization: 'NCPOR / Ministry of Earth Sciences (MoES)',
    specialization: 'Aethalometer Black Carbon & Inversion Dynamics',
  },
  logistics: {
    name: 'Cdr. Vikramaditya Rawat',
    role: 'Polar Fleet Operations & Icebreaker Commander',
    organization: 'Indian Antarctic Logistics Wing',
    specialization: 'Arc7 Icebreaker Routing & Heavy Fuel Transfer',
  },
  treaty: {
    name: 'Amb. Sunita Narayanan',
    role: 'Legal Advisor & Antarctic Treaty Inspector',
    organization: 'Ministry of External Affairs / MoES Treaty Cell',
    specialization: 'Madrid Protocol Annex I–VI Compliance',
  },
  student: {
    name: 'Aarav Mehta',
    role: 'Research Fellow & Science Communicator',
    organization: 'IISc Bangalore / NCPOR Polar Outreach',
    specialization: 'Arctic Teleconnections & Climate Dissemination',
  },
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY)
      if (stored) {
        return JSON.parse(stored)
      }
    } catch (e) {
      console.warn('Failed to parse auth session from localStorage:', e)
    }
    // Default to guest demo user for frictionless out-of-the-box exploration
    return DEFAULT_GUEST_USER
  })

  useEffect(() => {
    if (user) {
      try {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user))
      } catch (e) {
        console.error('Failed to persist auth session:', e)
      }
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY)
    }
  }, [user])

  const loginAsGuest = (customRole?: string) => {
    const guestProfile: UserProfile = {
      ...DEFAULT_GUEST_USER,
      role: customRole || DEFAULT_GUEST_USER.role,
    }
    setUser(guestProfile)
    // Ensure initial sample runs exist without wiping user-saved runs
    getLocalRuns()
  }

  const loginAsResearcher = (name: string, email: string, organization = 'NCPOR / Polar Research Partner') => {
    setUser({
      id: `researcher-${Date.now()}`,
      name: name.trim() || 'Polar Researcher',
      email: email.trim() || 'researcher@ncpor.gov.in',
      role: 'Verified Polar Researcher',
      organization,
      isGuest: false,
      specialization: 'Polar Science & Telemetry Analytics',
    })
    getLocalRuns()
  }

  const logout = () => {
    setUser(null)
  }

  const switchPersona = (personaKey: 'scientist' | 'logistics' | 'treaty' | 'student') => {
    const persona = PERSONAS[personaKey]
    if (!persona) return
    setUser(prev => ({
      ...(prev || DEFAULT_GUEST_USER),
      ...persona,
      isGuest: prev?.isGuest ?? true,
    } as UserProfile))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isGuest: !!user?.isGuest,
        loginAsGuest,
        loginAsResearcher,
        logout,
        switchPersona,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
