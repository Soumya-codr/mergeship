'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuth } from '@/components/providers/AuthProvider'
import { supabase } from '@/lib/supabase'
import { toast } from '@/lib/utils'

export default function MaintainerOnboardingPage() {
  const { user, profile, refreshProfile } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push('/auth/signin')
      return
    }

    if (profile && profile.settings?.onboardingCompleted) {
      router.push('/maintainer/dashboard')
      return
    }
  }, [user, profile, router])

  const handleCompleteOnboarding = async () => {
    if (!user || !profile) return

    setLoading(true)
    try {
      // @ts-ignore - Database type issue, will fix later
      const { error } = await (supabase as any)
        .from('users')
        .update({
          settings: {
            ...((profile.settings as any) || {}),
            onboardingCompleted: true
          }
        })
        .eq('id', user.id)

      if (error) {
        toast.error('Failed to complete onboarding')
        console.error('Onboarding error:', error)
        return
      }

      await refreshProfile()
      toast.success('Welcome to MergeShip! 🎉')
      router.push('/maintainer/dashboard')
    } catch (error) {
      toast.error('An error occurred during onboarding')
      console.error('Onboarding error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome to MergeShip, {profile.name || profile.github_username}! 🎛️
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Let's set up your maintainer command center
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="card"
        >
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            🚀 Maintainer Features Coming Soon
          </h2>
          
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold text-blue-900 mb-2">🤖 AI-Powered Triage</h3>
                <p className="text-sm text-blue-700">
                  Automatic issue categorization, labeling, and smart assignment based on team expertise.
                </p>
              </div>

              <div className="p-4 bg-green-50 rounded-lg">
                <h3 className="font-semibold text-green-900 mb-2">👥 Smart Matching</h3>
                <p className="text-sm text-green-700">
                  AI finds perfect contributors for your issues based on skills and experience.
                </p>
              </div>

              <div className="p-4 bg-purple-50 rounded-lg">
                <h3 className="font-semibold text-purple-900 mb-2">📊 Team Analytics</h3>
                <p className="text-sm text-purple-700">
                  Comprehensive insights into team performance and project health.
                </p>
              </div>

              <div className="p-4 bg-yellow-50 rounded-lg">
                <h3 className="font-semibold text-yellow-900 mb-2">⚡ Bulk Operations</h3>
                <p className="text-sm text-yellow-700">
                  Manage multiple issues and PRs efficiently with bulk labeling and assignment.
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg">
              <h3 className="font-semibold text-gray-900 mb-4">Next Steps</h3>
              <div className="space-y-2 text-sm text-gray-700">
                <div className="flex items-center gap-2">
                  <span className="text-green-500">✓</span>
                  <span>GitHub profile connected</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-yellow-500">⏳</span>
                  <span>Install GitHub App on your repositories</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-yellow-500">⏳</span>
                  <span>Configure team members and permissions</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-yellow-500">⏳</span>
                  <span>Set up issue triage preferences</span>
                </div>
              </div>
            </div>

            <div className="text-center">
              <h4 className="font-medium text-gray-900 mb-2">Ready to streamline your project management?</h4>
              <p className="text-sm text-gray-600 mb-4">
                Complete your setup to access the full maintainer command center.
              </p>
            </div>
          </div>

          <div className="flex justify-center mt-6">
            <button
              onClick={handleCompleteOnboarding}
              disabled={loading}
              className="btn-primary"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Setting up...
                </div>
              ) : (
                'Complete Setup 🚀'
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}