'use client'

import { useAuth } from '@/components/providers/AuthProvider'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function MaintainerDashboard() {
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
            Maintainer Command Center 🎛️
          </h1>
          <p className="text-gray-600 mt-2">
            Welcome back, {profile.name || profile.github_username}! Manage your projects efficiently.
          </p>
        </div>

        {/* Coming Soon Section */}
        <div className="card text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">🚧 Command Center Under Construction</h2>
          <p className="text-gray-600 mb-6">
            We're building powerful maintainer tools including AI triage, team management, 
            and advanced analytics. Coming very soon!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* AI Triage */}
          <div className="card">
            <div className="text-center">
              <div className="h-12 w-12 bg-blue-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl">🤖</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">AI-Powered Triage</h3>
              <p className="text-sm text-gray-600 mb-4">
                Automatic issue categorization and smart assignment
              </p>
              <div className="text-xs text-gray-500">Coming Soon</div>
            </div>
          </div>

          {/* Team Management */}
          <div className="card">
            <div className="text-center">
              <div className="h-12 w-12 bg-green-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl">👥</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Team Management</h3>
              <p className="text-sm text-gray-600 mb-4">
                Workload balancing and performance analytics
              </p>
              <div className="text-xs text-gray-500">Coming Soon</div>
            </div>
          </div>

          {/* Contributor Matching */}
          <div className="card">
            <div className="text-center">
              <div className="h-12 w-12 bg-purple-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl">🎯</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart Matching</h3>
              <p className="text-sm text-gray-600 mb-4">
                Find perfect contributors for your issues
              </p>
              <div className="text-xs text-gray-500">Coming Soon</div>
            </div>
          </div>

          {/* Analytics */}
          <div className="card">
            <div className="text-center">
              <div className="h-12 w-12 bg-yellow-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Advanced Analytics</h3>
              <p className="text-sm text-gray-600 mb-4">
                Project health and contributor insights
              </p>
              <div className="text-xs text-gray-500">Coming Soon</div>
            </div>
          </div>

          {/* Bulk Operations */}
          <div className="card">
            <div className="text-center">
              <div className="h-12 w-12 bg-red-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl">⚡</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Bulk Operations</h3>
              <p className="text-sm text-gray-600 mb-4">
                Manage multiple issues and PRs efficiently
              </p>
              <div className="text-xs text-gray-500">Coming Soon</div>
            </div>
          </div>

          {/* GitHub Integration */}
          <div className="card">
            <div className="text-center">
              <div className="h-12 w-12 bg-gray-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <span className="text-2xl">🔗</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">GitHub Integration</h3>
              <p className="text-sm text-gray-600 mb-4">
                Seamless webhook and API integration
              </p>
              <div className="text-xs text-gray-500">Coming Soon</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}