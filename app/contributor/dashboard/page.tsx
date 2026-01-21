'use client'

import { useAuth } from '@/components/providers/AuthProvider'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { motion } from 'framer-motion'
import Image from 'next/image'
import { ChartBarIcon, BoltIcon, CodeBracketIcon, BugAntIcon, FireIcon, ComputerDesktopIcon } from '@heroicons/react/24/solid'
import dynamicImport from 'next/dynamic'
import { ErrorBoundary } from '@/components/ErrorBoundary'

// Prevent static generation - force dynamic rendering
export const dynamic = 'force-dynamic'

// Disable SSR for client-heavy components to prevent hydration errors
const ActivityFeed = dynamicImport(() => import('@/components/ActivityFeed'), {
  ssr: false,
  loading: () => <div className="glass-card p-8"><p className="text-gray-400">Loading activity...</p></div>
})

const RecommendedIssues = dynamicImport(() => import('@/components/RecommendedIssues'), {
  ssr: false,
  loading: () => <div className="glass-card p-8"><p className="text-gray-400">Loading recommendations...</p></div>
})

export default function ContributorDashboard() {
  const { user, profile, loading, refreshProfile } = useAuth()
  const router = useRouter()
  const [syncing, setSyncing] = useState(false)
  const [syncMode, setSyncMode] = useState<'basic' | 'detailed'>('basic')
  const [progress, setProgress] = useState(0)
  const [loadingText, setLoadingText] = useState('')

  // Don't redirect while still checking auth
  useEffect(() => {
    // Only redirect if we're sure user is not authenticated
    // Don't redirect during loading phase
    if (loading) return

    if (!user) {
      console.log('No user found, redirecting to signin')
      router.push('/auth/signin')
    } else {
      console.log('User authenticated:', user.email)
    }
  }, [user, loading, router])

  const syncGitHubData = async (mode: 'basic' | 'detailed' = 'basic') => {
    if (!user?.id || !user?.user_metadata?.user_name || syncing) return

    setSyncing(true)
    setSyncMode(mode)
    setProgress(10)
    setLoadingText('Connecting to GitHub...')

    try {
      const { data: { session } } = await supabase.auth.getSession()
      const accessToken = session?.provider_token

      setProgress(30)
      setLoadingText(mode === 'detailed' ? 'Fetching detailed stats...' : 'Fetching data...')

      const response = await fetch('/api/user/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          username: user.user_metadata.user_name,
          accessToken,
          mode
        })
      })

      setProgress(70)
      const data = await response.json()

      if (data.success) {
        setProgress(90)
        setLoadingText('Refreshing profile...')
        await refreshProfile()
        setProgress(100)
        setLoadingText('Complete!')
      }
    } catch (error) {
      console.error('Sync failed:', error)
    } finally {
      setTimeout(() => {
        setSyncing(false)
        setProgress(0)
      }, 1000)
    }
  }

  const displayName = profile?.name || user?.user_metadata?.full_name || 'Developer'
  const displayUsername = profile?.github_username || user?.user_metadata?.user_name || 'user'
  const displayAvatar = profile?.avatar_url || user?.user_metadata?.avatar_url

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-black text-white" suppressHydrationWarning>
        <div className="hero-bg" />

        {loading ? (
          <div className="h-screen flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-400">Loading your dashboard...</p>
            </motion.div>
          </div>
        ) : (
          <>
            {/* Header */}
            <header className="sticky top-0 z-50 backdrop-blur-md bg-black/50 border-b border-white/10" suppressHydrationWarning>
              <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
                <h1 className="text-2xl font-bold accent-text">MergeShip</h1>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => syncGitHubData('basic')}
                    disabled={syncing}
                    className="btn-secondary text-sm px-4 py-2"
                  >
                    {syncing && syncMode === 'basic' ? 'Syncing...' : 'Quick Sync'}
                  </button>
                  <button
                    onClick={() => syncGitHubData('detailed')}
                    disabled={syncing}
                    className="btn-premium text-sm px-4 py-2"
                  >
                    {syncing && syncMode === 'detailed' ? 'Syncing...' : 'Detailed Sync'}
                  </button>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    {displayAvatar ? (
                      <Image src={displayAvatar} alt="Avatar" width={40} height={40} className="rounded-full" />
                    ) : (
                      <span className="text-sm font-bold">{displayName[0]}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              {syncing && (
                <div className="h-1 bg-black/50">
                  <motion.div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-600"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              )}
            </header>

            <main className="max-w-7xl mx-auto px-6 py-12">
              {/* Welcome Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-12"
              >
                <div className="hero-badge mb-4">CONTRIBUTOR DASHBOARD</div>
                <h2 className="text-5xl md:text-7xl font-bold mb-4">
                  Welcome back, <span className="accent-text">{displayName.split(' ')[0]}</span>!
                </h2>
                <p className="text-gray-400 text-lg">
                  @{displayUsername} • Ready to make some amazing contributions today?
                </p>
                {syncing && (
                  <p className="text-blue-400 text-sm mt-2">{loadingText}</p>
                )}
              </motion.div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {[
                  { label: 'Level', value: profile?.level || 1, Icon: ChartBarIcon, color: 'from-blue-500 to-cyan-500' },
                  { label: 'Total XP', value: profile?.total_xp || 100, Icon: BoltIcon, color: 'from-purple-500 to-pink-500' },
                  { label: 'Total PRs', value: profile?.total_prs || 0, Icon: CodeBracketIcon, color: 'from-green-500 to-emerald-500' },
                  { label: 'Issues', value: profile?.total_issues || 0, Icon: BugAntIcon, color: 'from-orange-500 to-red-500' }
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="glass-card p-6"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.color} bg-opacity-20`}>
                        <stat.Icon className="w-6 h-6 text-white" />
                      </div>
                      <div className={`w-2 h-2 rounded-full bg-gradient-to-r ${stat.color}`} />
                    </div>
                    <h3 className="text-gray-400 text-sm mb-1">{stat.label}</h3>
                    <p className="text-3xl font-bold">{stat.value.toLocaleString()}</p>
                  </motion.div>
                ))}
              </div>

              {/* Streaks & Skills */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
                {/* Streaks */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass-card p-8"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-orange-500 to-red-500 bg-opacity-20">
                      <FireIcon className="w-6 h-6 text-orange-400" />
                    </div>
                    <h3 className="text-2xl font-bold">Contribution Streaks</h3>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-400">Current Streak</span>
                        <span className="text-2xl font-bold accent-text">{profile?.current_streak || 0} days</span>
                      </div>
                      <div className="w-full bg-gray-800 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-orange-500 to-red-500 h-2 rounded-full"
                          style={{ width: `${Math.min((profile?.current_streak || 0) / (profile?.best_streak || 1) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-400">Best Streak</span>
                        <span className="text-xl font-bold">{profile?.best_streak || 0} days</span>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Skills */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="glass-card p-8"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 bg-opacity-20">
                      <ComputerDesktopIcon className="w-6 h-6 text-blue-400" />
                    </div>
                    <h3 className="text-2xl font-bold">Your Skills</h3>
                  </div>
                  <div className="mb-4">
                    <p className="text-sm text-gray-400 mb-2">Skill Level</p>
                    <div className="inline-block px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30">
                      <span className="accent-text font-bold">{profile?.skill_level || 'BEGINNER'}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-400 mb-3">Languages</p>
                    <div className="flex flex-wrap gap-2">
                      {(profile?.primary_languages || []).length > 0 ? (
                        (profile?.primary_languages || []).map((lang: string) => (
                          <span key={lang} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm">
                            {lang}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-500 text-sm">Sync to discover your languages</span>
                      )}
                    </div>
                  </div>
                  {(profile?.frameworks || []).length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm text-gray-400 mb-3">Frameworks</p>
                      <div className="flex flex-wrap gap-2">
                        {(profile?.frameworks || []).map((fw: string) => (
                          <span key={fw} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm">
                            {fw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              </div>

              {/* Recent Activity & Recommended Issues */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Recent Activity */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <ActivityFeed activities={profile?.settings?.recent_activity || []} />
                </motion.div>

                {/* Recommended Issues */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 }}
                >
                  <RecommendedIssues
                    skillLevel={profile?.skill_level}
                    languages={profile?.primary_languages}
                    recentActivity={profile?.settings?.recent_activity}
                  />
                </motion.div>
              </div>

              {/* CTA Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-12 glass-card p-12 text-center"
              >
                <h3 className="text-3xl font-bold mb-4">
                  More Features <span className="accent-text">Coming Soon</span> 🚀
                </h3>
                <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
                  We're building an amazing contributor experience with issue recommendations, community features, and advanced gamification. Stay tuned!
                </p>
                <button
                  onClick={() => syncGitHubData('detailed')}
                  disabled={syncing}
                  className="btn-premium"
                >
                  {syncing ? 'Syncing...' : 'Update My Stats'}
                </button>
              </motion.div>
            </main>
          </>
        )}
      </div>
    </ErrorBoundary>
  )
}