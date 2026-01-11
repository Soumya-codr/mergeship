'use client'

import { useAuth } from '@/components/providers/AuthProvider'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function ContributorDashboard() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/signin')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!user || !profile) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {profile.name || profile.github_username}! 🎉
          </h1>
          <p className="text-gray-600 mt-2">
            Ready to make some amazing contributions today?
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Level Card */}
          <div className="card">
            <div className="text-center">
              <div className="h-16 w-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white font-bold text-xl">
                {profile.level}
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Level {profile.level}</h3>
              <p className="text-sm text-gray-600">{profile.total_xp} XP</p>
              <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full" 
                  style={{ width: '75%' }} 
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">75% to next level</p>
            </div>
          </div>

          {/* Stats Card */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total PRs:</span>
                <span className="font-medium">{profile.total_prs}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Issues Resolved:</span>
                <span className="font-medium">{profile.total_issues}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Current Streak:</span>
                <span className="font-medium">{profile.current_streak} days 🔥</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Best Streak:</span>
                <span className="font-medium">{profile.best_streak} days</span>
              </div>
            </div>
          </div>

          {/* Skills Card */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Skills</h3>
            <div className="space-y-3">
              <div>
                <span className="text-gray-600">Skill Level:</span>
                <span className="ml-2 badge badge-primary">{profile.skill_level}</span>
              </div>
              <div>
                <span className="text-gray-600">Languages:</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {profile.primary_languages.slice(0, 3).map(lang => (
                    <span key={lang} className="badge badge-success text-xs">{lang}</span>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-gray-600">Frameworks:</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {profile.frameworks.slice(0, 2).map(framework => (
                    <span key={framework} className="badge badge-warning text-xs">{framework}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Coming Soon Section */}
        <div className="card text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">🚧 Dashboard Under Construction</h2>
          <p className="text-gray-600 mb-6">
            We're building an amazing contributor experience with issue recommendations, 
            community features, and gamification. Stay tuned!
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