'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'

interface UserProfile {
  id: string
  github_id?: number
  github_username?: string
  name?: string
  avatar_url?: string
  skill_level?: string
  level?: number
  total_xp?: number
  total_prs?: number
  total_issues?: number
  current_streak?: number
  best_streak?: number
  primary_languages?: string[]
  frameworks?: string[]
  settings?: any
}

interface AuthContextType {
  user: User | null
  profile: UserProfile | null
  loading: boolean
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: false,
  signOut: async () => { },
  refreshProfile: async () => { }
})


export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true) // Start with TRUE - we're checking auth

  useEffect(() => {
    console.log('[AuthProvider] Initializing...')
    setLoading(true)

    // Check current session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      console.log('[AuthProvider] Initial session check:', session?.user?.email || 'No session')
      setUser(session?.user ?? null)

      // Fetch profile if user exists
      if (session?.user) {
        try {
          const { data: profileData } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .single()

          console.log('[AuthProvider] Profile loaded:', profileData?.github_username)
          setProfile(profileData)
        } catch (error) {
          console.error('[AuthProvider] Profile fetch error:', error)
          setProfile(null)
        }
      }

      // Finish loading
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('[AuthProvider] Auth state changed:', event, session?.user?.email)

      setUser(session?.user ?? null)

      if (session?.user) {
        // Fetch profile on sign in
        try {
          const { data: profileData } = await supabase
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .single()

          setProfile(profileData)
        } catch (error) {
          console.error('[AuthProvider] Profile fetch error on auth change:', error)
        }
      } else {
        setProfile(null)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const refreshProfile = async () => {
    if (!user?.id) return

    try {
      const { data: profileData } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()

      setProfile(profileData)
    } catch (error) {
      console.error('Error refreshing profile:', error)
    }
  }

  const signOut = async () => {
    try {
      await supabase.auth.signOut()
      setProfile(null)
    } catch (error) {
      console.log('Sign out error:', error)
    }
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}