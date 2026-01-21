'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuth } from '@/components/providers/AuthProvider'
import { supabase } from '@/lib/supabase'
import { GamificationEngine } from '@/lib/gamification'
import { toast } from '@/lib/utils'

export default function ContributorOnboardingPage() {
  const { user, profile, refreshProfile } = useAuth()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1)
  const [preferences, setPreferences] = useState({
    skillLevelOverride: '',
    interestedLanguages: [] as string[],
    contributionGoals: [] as string[],
    timeCommitment: '',
    experienceLevel: ''
  })

  useEffect(() => {
    if (!user) {
      router.push('/auth/signin')
      return
    }

    if (profile && profile.settings?.onboardingCompleted) {
      router.push('/contributor/dashboard')
      return
    }
  }, [user, profile, router])

  const handleLanguageToggle = (language: string) => {
    setPreferences(prev => ({
      ...prev,
      interestedLanguages: prev.interestedLanguages.includes(language)
        ? prev.interestedLanguages.filter(l => l !== language)
        : [...prev.interestedLanguages, language]
    }))
  }

  const handleGoalToggle = (goal: string) => {
    setPreferences(prev => ({
      ...prev,
      contributionGoals: prev.contributionGoals.includes(goal)
        ? prev.contributionGoals.filter(g => g !== goal)
        : [...prev.contributionGoals, goal]
    }))
  }

  const handleCompleteOnboarding = async () => {
    if (!user || !profile) return

    setLoading(true)
    try {
      // Update user profile with preferences
      const updateData = {
        skill_level: preferences.skillLevelOverride || profile.skill_level,
        primary_languages: preferences.interestedLanguages.length > 0
          ? preferences.interestedLanguages
          : (profile.primary_languages || []),
        settings: {
          ...profile.settings,
          onboardingCompleted: true,
          contributionGoals: preferences.contributionGoals,
          timeCommitment: preferences.timeCommitment,
          experienceLevel: preferences.experienceLevel
        }
      }

      const { error } = await (supabase as any)
        .from('users')
        .update(updateData)
        .eq('id', user.id)

      if (error) {
        toast.error('Failed to complete onboarding')
        console.error('Onboarding error:', error)
        return
      }

      // Award first-time bonus XP
      const achievementData = {
        user_id: user.id,
        achievement_type: 'FIRST_CONTRIBUTION',
        achievement_name: 'Welcome to MergeShip',
        description: 'Completed onboarding and joined the community',
        icon: '🎉',
        xp_reward: GamificationEngine.XP_REWARDS.FIRST_CONTRIBUTION,
        metadata: { onboarding: true }
      }

      await (supabase as any)
        .from('achievements')
        .insert(achievementData)

      await refreshProfile()
      toast.success('Welcome to MergeShip! 🎉')
      router.push('/contributor/dashboard')
    } catch (error) {
      toast.error('An error occurred during onboarding')
      console.error('Onboarding error:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-white">
            Welcome to MergeShip, {profile.name || profile.github_username}! 🎉
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Let's set up your contributor profile to find perfect issues for you
          </p>
        </motion.div>

        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-sm text-gray-400 mb-2">
            <span>Step {step} of 3</span>
            <span>{Math.round((step / 3) * 100)}% complete</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1: Profile Analysis */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card"
          >
            <h2 className="text-xl font-semibold text-white mb-6">
              📊 Your GitHub Profile Analysis
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-white mb-3">Detected Skills</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Skill Level</span>
                    <span className="px-2 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs border border-blue-500/30">{profile.skill_level}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Primary Languages</span>
                    <div className="flex gap-1">
                      {(profile.primary_languages || []).slice(0, 3).map(lang => (
                        <span key={lang} className="px-2 py-1 bg-green-500/20 text-green-300 rounded-full text-xs border border-green-500/30">{lang}</span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400">Frameworks</span>
                    <div className="flex gap-1">
                      {(profile.frameworks || []).slice(0, 2).map(framework => (
                        <span key={framework} className="px-2 py-1 bg-yellow-500/20 text-yellow-300 rounded-full text-xs border border-yellow-500/30">{framework}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium text-white mb-3">Recommended Issues</h3>
                <div className="space-y-2 text-sm text-gray-400">
                  <div className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Easy to Medium difficulty</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    <span>{profile.primary_languages?.[0] || 'Your language'} projects</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Good first issues</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-green-400">✓</span>
                    <span>Documentation improvements</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
              <h4 className="font-medium text-blue-300 mb-2">Want to override our analysis?</h4>
              <select
                value={preferences.skillLevelOverride}
                onChange={(e) => setPreferences(prev => ({ ...prev, skillLevelOverride: e.target.value }))}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
              >
                <option value="">Use AI Analysis ({profile.skill_level})</option>
                <option value="BEGINNER">🌱 Beginner - I'm new to open source</option>
                <option value="INTERMEDIATE">🚀 Intermediate - I have some experience</option>
                <option value="ADVANCED">⚡ Advanced - I'm experienced</option>
                <option value="EXPERT">🏆 Expert - I'm highly experienced</option>
              </select>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setStep(2)}
                className="btn-primary"
              >
                Continue →
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 2: Preferences */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card"
          >
            <h2 className="text-xl font-semibold text-white mb-6">
              🎯 Your Contribution Preferences
            </h2>

            <div className="space-y-6">
              {/* Languages */}
              <div>
                <h3 className="font-medium text-white mb-3">Languages you want to work with</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {['JavaScript', 'TypeScript', 'Python', 'Java', 'Go', 'Rust', 'PHP', 'Ruby', 'C++', 'C#', 'Swift', 'Kotlin'].map(lang => (
                    <button
                      key={lang}
                      onClick={() => handleLanguageToggle(lang)}
                      className={`p-2 rounded-lg text-sm font-medium transition-colors ${preferences.interestedLanguages.includes(lang)
                        ? 'bg-blue-500/20 text-blue-300 border-2 border-blue-500/30'
                        : 'bg-gray-800 text-gray-300 border-2 border-transparent hover:bg-gray-700'
                        }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              {/* Contribution Goals */}
              <div>
                <h3 className="font-medium text-white mb-3">What do you want to achieve?</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {[
                    'Learn new technologies',
                    'Build portfolio',
                    'Help open source projects',
                    'Network with developers',
                    'Improve coding skills',
                    'Contribute to favorite tools'
                  ].map(goal => (
                    <button
                      key={goal}
                      onClick={() => handleGoalToggle(goal)}
                      className={`p-3 rounded-lg text-sm font-medium text-left transition-colors ${preferences.contributionGoals.includes(goal)
                        ? 'bg-blue-500/20 text-blue-300 border-2 border-blue-500/30'
                        : 'bg-gray-800 text-gray-300 border-2 border-transparent hover:bg-gray-700'
                        }`}
                    >
                      {goal}
                    </button>
                  ))}
                </div>
              </div>

              {/* Time Commitment */}
              <div>
                <h3 className="font-medium text-white mb-3">How much time can you dedicate?</h3>
                <select
                  value={preferences.timeCommitment}
                  onChange={(e) => setPreferences(prev => ({ ...prev, timeCommitment: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="">Select time commitment</option>
                  <option value="casual">🌱 Casual - Few hours per week</option>
                  <option value="regular">🚀 Regular - 5-10 hours per week</option>
                  <option value="dedicated">⚡ Dedicated - 10+ hours per week</option>
                </select>
              </div>
            </div>

            <div className="flex justify-between mt-6">
              <button
                onClick={() => setStep(1)}
                className="btn-secondary"
              >
                ← Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="btn-primary"
              >
                Continue →
              </button>
            </div>
          </motion.div>
        )}

        {/* Step 3: Complete */}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card"
          >
            <h2 className="text-xl font-semibold text-white mb-6">
              🎉 You're All Set!
            </h2>

            <div className="space-y-6">
              <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 p-6 rounded-lg border border-blue-500/20">
                <h3 className="font-semibold text-white mb-4">Your MergeShip Profile</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-400">Skill Level:</span>
                    <span className="ml-2 px-2 py-1 bg-blue-500/20 text-blue-300 rounded-full text-xs border border-blue-500/30">
                      {preferences.skillLevelOverride || profile.skill_level}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400">Languages:</span>
                    <span className="ml-2 text-white">
                      {(preferences.interestedLanguages.length > 0
                        ? preferences.interestedLanguages
                        : (profile.primary_languages || [])
                      ).slice(0, 3).join(', ')}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400">Time Commitment:</span>
                    <span className="ml-2 capitalize text-white">{preferences.timeCommitment}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Goals:</span>
                    <span className="ml-2 text-white">{preferences.contributionGoals.length} selected</span>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-500/10 p-4 rounded-lg border border-yellow-500/20">
                <h4 className="font-medium text-yellow-300 mb-2">🎁 Welcome Bonus!</h4>
                <p className="text-sm text-yellow-200">
                  You'll receive <strong>100 XP</strong> for completing onboarding and joining the MergeShip community!
                </p>
              </div>

              <div className="text-center">
                <h4 className="font-medium text-white mb-2">Ready to start contributing?</h4>
                <p className="text-sm text-gray-400 mb-4">
                  We'll find issues that perfectly match your skills and interests.
                </p>
              </div>
            </div>

            <div className="flex justify-between mt-6">
              <button
                onClick={() => setStep(2)}
                className="btn-secondary"
              >
                ← Back
              </button>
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
        )}
      </div>
    </div>
  )
}