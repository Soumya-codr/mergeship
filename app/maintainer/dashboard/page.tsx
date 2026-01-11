'use client'

import { useAuth } from '@/components/providers/AuthProvider'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

// Mock realistic maintainer data
const mockMaintainerProfile = {
  name: 'Sarah Chen',
  github_username: 'sarahchen',
  level: 12,
  total_xp: 8750,
  projects_maintained: 8,
  total_contributors: 156,
  issues_managed: 342,
  prs_reviewed: 189,
  skill_level: 'Expert',
  primary_languages: ['TypeScript', 'Rust', 'Go', 'Python'],
  frameworks: ['React', 'Next.js', 'Svelte', 'FastAPI'],
  avatar_url: 'https://avatars.githubusercontent.com/u/2?v=4'
}

export default function MaintainerDashboard() {
  const { user, profile, loading } = useAuth()
  const router = useRouter()
  const [displayProfile, setDisplayProfile] = useState(mockMaintainerProfile)

  useEffect(() => {
    // Temporarily bypass auth check for testing
    // if (!loading && !user) {
    //   router.push('/auth/signin')
    // }
    
    // Use real profile if available, otherwise use mock data
    if (profile && profile.github_username) {
      setDisplayProfile({
        ...mockMaintainerProfile,
        name: profile.name || mockMaintainerProfile.name,
        github_username: profile.github_username,
        avatar_url: profile.avatar_url || mockMaintainerProfile.avatar_url
      })
    } else if (user?.user_metadata) {
      setDisplayProfile({
        ...mockMaintainerProfile,
        name: user.user_metadata.full_name || user.user_metadata.name || mockMaintainerProfile.name,
        github_username: user.user_metadata.user_name || mockMaintainerProfile.github_username,
        avatar_url: user.user_metadata.avatar_url || mockMaintainerProfile.avatar_url
      })
    }
  }, [user, profile, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    )
  }

  // Temporarily bypass auth check for testing
  // if (!loading && !user) {
  //   return null
  // }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center gap-4">
          <img 
            src={displayProfile.avatar_url} 
            alt={displayProfile.name}
            className="h-16 w-16 rounded-full border-4 border-white shadow-lg"
          />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {displayProfile.name}! 🚀
            </h1>
            <p className="text-gray-600 mt-1">
              @{displayProfile.github_username} • Your projects are thriving today
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {/* Level Card */}
          <div className="card">
            <div className="text-center">
              <div className="h-16 w-16 bg-gradient-to-r from-green-500 to-blue-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white font-bold text-xl">
                {displayProfile.level}
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Level {displayProfile.level}</h3>
              <p className="text-sm text-gray-600">{displayProfile.total_xp.toLocaleString()} XP</p>
              <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-green-500 to-blue-500 h-2 rounded-full" 
                  style={{ width: '60%' }} 
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">1,250 XP to next level</p>
            </div>
          </div>

          {/* Projects Card */}
          <div className="card">
            <div className="text-center">
              <div className="h-12 w-12 bg-green-100 rounded-lg mx-auto mb-3 flex items-center justify-center">
                <span className="text-2xl">📦</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Projects</h3>
              <p className="text-2xl font-bold text-green-600">{displayProfile.projects_maintained}</p>
              <p className="text-xs text-gray-500">Active repositories</p>
            </div>
          </div>

          {/* Contributors Card */}
          <div className="card">
            <div className="text-center">
              <div className="h-12 w-12 bg-blue-100 rounded-lg mx-auto mb-3 flex items-center justify-center">
                <span className="text-2xl">👥</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Contributors</h3>
              <p className="text-2xl font-bold text-blue-600">{displayProfile.total_contributors}</p>
              <p className="text-xs text-gray-500">Across all projects</p>
            </div>
          </div>

          {/* Reviews Card */}
          <div className="card">
            <div className="text-center">
              <div className="h-12 w-12 bg-purple-100 rounded-lg mx-auto mb-3 flex items-center justify-center">
                <span className="text-2xl">✅</span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Reviews</h3>
              <p className="text-2xl font-bold text-purple-600">{displayProfile.prs_reviewed}</p>
              <p className="text-xs text-gray-500">PRs reviewed</p>
            </div>
          </div>
        </div>

        {/* Project Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Top Projects</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900">awesome-react-components</h4>
                  <p className="text-sm text-gray-600">⭐ 12.4k • 🍴 2.1k • TypeScript</p>
                </div>
                <span className="badge badge-success">Active</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900">next-auth-toolkit</h4>
                  <p className="text-sm text-gray-600">⭐ 8.7k • 🍴 1.3k • JavaScript</p>
                </div>
                <span className="badge badge-warning">Needs Review</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900">rust-web-framework</h4>
                  <p className="text-sm text-gray-600">⭐ 5.2k • 🍴 890 • Rust</p>
                </div>
                <span className="badge badge-success">Active</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Merged PR #234 in <strong>awesome-react-components</strong></span>
                <span className="text-xs text-gray-500 ml-auto">1h ago</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Reviewed 3 PRs in <strong>next-auth-toolkit</strong></span>
                <span className="text-xs text-gray-500 ml-auto">3h ago</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                <div className="h-2 w-2 bg-purple-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Released v2.1.0 of <strong>rust-web-framework</strong></span>
                <span className="text-xs text-gray-500 ml-auto">1d ago</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
                <div className="h-2 w-2 bg-orange-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Closed 5 issues across projects</span>
                <span className="text-xs text-gray-500 ml-auto">2d ago</span>
              </div>
            </div>
          </div>
        </div>

        {/* Coming Soon Section */}
        <div className="card text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">🚧 Advanced Maintainer Tools Coming Soon</h2>
          <p className="text-gray-600 mb-6">
            We're building powerful tools to help you manage your projects more effectively, 
            find quality contributors, and grow your community.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="font-semibold text-green-900">🎯 Smart Contributor Matching</h3>
              <p className="text-green-700">Find the perfect contributors for your issues</p>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-900">📊 Advanced Analytics</h3>
              <p className="text-blue-700">Deep insights into project health and growth</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-semibold text-purple-900">🤖 Automated Workflows</h3>
              <p className="text-purple-700">Smart automation for common tasks</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}