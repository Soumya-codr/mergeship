'use client'

import { useAuth } from '@/components/providers/AuthProvider'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

// Mock realistic GitHub data for demo
const mockProfile = {
  name: 'Alex Johnson',
  github_username: 'alexjohnson',
  level: 7,
  total_xp: 3420,
  total_prs: 47,
  total_issues: 23,
  current_streak: 12,
  best_streak: 28,
  skill_level: 'Intermediate',
  primary_languages: ['JavaScript', 'TypeScript', 'Python', 'Go'],
  frameworks: ['React', 'Next.js', 'Node.js', 'Express'],
  avatar_url: 'https://avatars.githubusercontent.com/u/1?v=4'
}

export default function ContributorDashboard() {
  const { user, profile, loading, refreshProfile } = useAuth()
  const router = useRouter()
  const [displayProfile, setDisplayProfile] = useState(mockProfile)
  const [syncCompleted, setSyncCompleted] = useState(false)

  useEffect(() => {
    // Redirect to signin if not authenticated (only when loading is complete)
    if (!loading && !user) {
      router.push('/auth/signin')
      return
    }

    // Don't process profile data while still loading
    if (loading || !user) return

    // Create user in database if doesn't exist
    const ensureUserExists = async () => {
      if (!user?.id || !user?.user_metadata?.user_name) return

      try {
        // Try to create user (will be ignored if already exists)
        await (supabase as any)
          .from('users')
          .insert({
            id: user.id,
            github_id: user.user_metadata.provider_id,
            github_username: user.user_metadata.user_name,
            name: user.user_metadata.full_name || user.user_metadata.name,
            email: user.email,
            avatar_url: user.user_metadata.avatar_url,
            role: 'contributor',
            skill_level: 'BEGINNER',
            total_xp: 0,
            level: 1,
            current_streak: 0,
            best_streak: 0,
            total_prs: 0,
            total_issues: 0,
            primary_languages: [],
            frameworks: [],
            experience_areas: []
          })
          .select()
          .single()
      } catch (err) {
        // Ignore errors - user might already exist
        console.log('User might already exist (expected)')
      }
    }

    // Auto-sync GitHub data if this is a new user or data is stale
    const syncGitHubData = async () => {
      if (!user?.id || !user?.user_metadata?.user_name || syncCompleted) return

      try {
        console.log('Syncing GitHub data for:', user.user_metadata.user_name)

        // Get GitHub access token from session
        const { data: { session } } = await supabase.auth.getSession()
        const accessToken = session?.provider_token // GitHub OAuth token

        if (!accessToken) {
          console.warn('No GitHub access token found - limited data will be fetched')
        }

        const response = await fetch('/api/user/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: user.id,
            username: user.user_metadata.user_name,
            accessToken // Pass token for GraphQL queries
          })
        })

        if (response.ok) {
          const data = await response.json()
          console.log('GitHub sync completed:', data)

          // Mark sync as completed
          setSyncCompleted(true)

          // IMPORTANT: Refresh profile to get updated data from database
          await refreshProfile()
        }
      } catch (error) {
        console.error('Failed to sync GitHub data:', error)
      }
    }

    // Ensure user exists first, then sync
    if (!profile || !profile.primary_languages || profile.primary_languages.length === 0) {
      ensureUserExists().then(() => {
        // After creating user, trigger sync
        syncGitHubData()
      })
    }

    // Use real profile if available
    if (profile && profile.github_username) {
      console.log('Using real profile data:', profile)
      setDisplayProfile({
        name: profile.name || user.user_metadata?.full_name || 'GitHub User',
        github_username: profile.github_username,
        avatar_url: profile.avatar_url || user.user_metadata?.avatar_url || mockProfile.avatar_url,
        level: profile.level || 1,
        total_xp: profile.total_xp || 0,
        total_prs: profile.total_prs || 0,
        total_issues: profile.total_issues || 0,
        current_streak: profile.current_streak || 0,
        best_streak: profile.best_streak || 0,
        skill_level: profile.skill_level || 'BEGINNER',
        primary_languages: profile.primary_languages || [],
        frameworks: profile.frameworks || []
      })
    } else if (user?.user_metadata) {
      // Show loading state while syncing
      setDisplayProfile({
        ...mockProfile,
        name: user.user_metadata.full_name || user.user_metadata.name || 'GitHub User',
        github_username: user.user_metadata.user_name || '',
        avatar_url: user.user_metadata.avatar_url || mockProfile.avatar_url
      })
    }
  }, [user, profile, loading, router, syncCompleted, refreshProfile])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!loading && !user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center gap-4">
          <img
            src={displayProfile.avatar_url}
            alt={displayProfile.name}
            className="h-16 w-16 rounded-full border-4 border-white shadow-lg"
          />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {displayProfile.name}! 🎉
            </h1>
            <p className="text-gray-600 mt-1">
              @{displayProfile.github_username} • Ready to make some amazing contributions today?
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Level Card */}
          <div className="card">
            <div className="text-center">
              <div className="h-16 w-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white font-bold text-xl">
                {displayProfile.level}
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Level {displayProfile.level}</h3>
              <p className="text-sm text-gray-600">{displayProfile.total_xp.toLocaleString()} XP</p>
              <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full"
                  style={{ width: '75%' }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">580 XP to next level</p>
            </div>
          </div>

          {/* Stats Card */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total PRs:</span>
                <span className="font-medium text-green-600">{displayProfile.total_prs}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Issues Resolved:</span>
                <span className="font-medium text-blue-600">{displayProfile.total_issues}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Current Streak:</span>
                <span className="font-medium text-orange-600">{displayProfile.current_streak} days 🔥</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Best Streak:</span>
                <span className="font-medium text-purple-600">{displayProfile.best_streak} days</span>
              </div>
            </div>
          </div>

          {/* Skills Card */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Skills</h3>
            <div className="space-y-3">
              <div>
                <span className="text-gray-600">Skill Level:</span>
                <span className="ml-2 badge badge-primary">{displayProfile.skill_level}</span>
              </div>
              <div>
                <span className="text-gray-600">Languages:</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {displayProfile.primary_languages.slice(0, 3).map(lang => (
                    <span key={lang} className="badge badge-success text-xs">{lang}</span>
                  ))}
                  {displayProfile.primary_languages.length > 3 && (
                    <span className="badge badge-gray text-xs">+{displayProfile.primary_languages.length - 3}</span>
                  )}
                </div>
              </div>
              <div>
                <span className="text-gray-600">Frameworks:</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {displayProfile.frameworks.slice(0, 2).map(framework => (
                    <span key={framework} className="badge badge-warning text-xs">{framework}</span>
                  ))}
                  {displayProfile.frameworks.length > 2 && (
                    <span className="badge badge-gray text-xs">+{displayProfile.frameworks.length - 2}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <div className="h-2 w-2 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-700">Merged PR #142 in <strong>react/react</strong></span>
              <span className="text-xs text-gray-500 ml-auto">2 hours ago</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-700">Opened issue #89 in <strong>vercel/next.js</strong></span>
              <span className="text-xs text-gray-500 ml-auto">1 day ago</span>
            </div>
            <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
              <div className="h-2 w-2 bg-purple-500 rounded-full"></div>
              <span className="text-sm text-gray-700">Earned badge: <strong>Code Reviewer</strong></span>
              <span className="text-xs text-gray-500 ml-auto">3 days ago</span>
            </div>
          </div>
        </div>

        {/* Coming Soon Section */}
        <div className="card text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">🚧 More Features Coming Soon</h2>
          <p className="text-gray-600 mb-6">
            We're building an amazing contributor experience with issue recommendations,
            community features, and advanced gamification. Stay tuned!
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-900">🎯 Smart Matching</h3>
              <p className="text-blue-700">AI-powered issue recommendations</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="font-semibold text-green-900">👥 Community</h3>
              <p className="text-green-700">Skill-based groups and mentorship</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-semibold text-purple-900">🏆 Achievements</h3>
              <p className="text-purple-700">Unlock badges and rewards</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}