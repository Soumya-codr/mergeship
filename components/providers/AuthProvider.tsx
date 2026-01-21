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
    let mounted = true

    const getProfile = async (userId: string) => {
      try {
        const { data } = await supabase
          .from('users')
          .select('*')
          .eq('id', userId)
          .single()

        if (mounted) setProfile(data)
      } catch (error) {
        console.error('Error fetching profile:', error)
      }
    }

    // 1. Fast initial check with getSession
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return

      if (session?.user) {
        setUser(session.user)
        // Fire and forget profile fetch - don't block UI
        getProfile(session.user.id)
      }

      // We have a definitive result from storage, stop loading
      setLoading(false)
    })

    // 2. Listen for changes (catches sign-in, sign-out, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return

      console.log('[AuthProvider] Event:', event)
      setUser(session?.user ?? null)

      if (session?.user) {
        if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') {
          // Fire and forget
          getProfile(session.user.id)
        }
      } else {
        setProfile(null)
      }

      // Ensure loading is false (redundant but safe)
      setLoading(false)
    })

    return () => {
      mounted = false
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