'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { githubApp } from '@/lib/github'
import { toast } from '@/lib/utils'

export default function SignUpPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState<'maintainer' | 'contributor'>('contributor')

  useEffect(() => {
    const roleParam = searchParams.get('role')
    if (roleParam === 'maintainer' || roleParam === 'contributor') {
      setRole(roleParam)
    }
  }, [searchParams])

  const handleGitHubSignUp = async () => {
    setLoading(true)

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: `${window.location.origin}/auth/callback?role=${role}`,
          scopes: 'read:user user:email repo'
        }
      })

      if (error) {
        toast.error('Failed to sign up with GitHub')
        console.error('GitHub signup error:', error)
      }
    } catch (error) {
      toast.error('An unexpected error occurred')
      console.error('Signup error:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 relative overflow-hidden flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Aurora background */}
      <div className="absolute inset-0 aurora-bg-alt opacity-30" />
      <div className="absolute inset-0 bg-gradient-to-br from-dark-900/80 via-transparent to-dark-900/80" />

      {/* Floating particles */}
      <div className="absolute inset-0 particles opacity-20" />

      <div className="max-w-md w-full space-y-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-card p-8 rounded-2xl border border-white/10 shadow-2xl"
        >
          {/* Logo */}
          <div className="text-center">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="h-12 w-12 bg-gradient-to-r from-neon-blue to-neon-purple rounded-xl flex items-center justify-center shadow-lg glow-blue">
                <span className="text-white font-bold text-lg">MS</span>
              </div>
              <span className="text-2xl font-bold text-white neon-text-sm">MergeShip</span>
            </Link>
          </div>

          {/* Header */}
          <div className="text-center mt-8">
            <h2 className="text-3xl font-bold text-white neon-text">
              Join MergeShip as a {role === 'maintainer' ? 'Maintainer' : 'Contributor'}
            </h2>
            <p className="mt-2 text-sm text-gray-300">
              {role === 'maintainer'
                ? 'Streamline your project management and find perfect contributors'
                : 'Discover issues that match your skills and level up your contributions'
              }
            </p>
          </div>

          {/* Role Selection */}
          <div className="mt-8">
            <div className="flex rounded-lg bg-white/5 backdrop-blur-sm p-1 border border-white/10">
              <button
                onClick={() => setRole('contributor')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-300 ${role === 'contributor'
                    ? 'bg-neon-blue/20 text-neon-blue shadow-sm border border-neon-blue/30 glow-blue'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                  }`}
              >
                🎯 Contributor
              </button>
              <button
                onClick={() => setRole('maintainer')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-300 ${role === 'maintainer'
                    ? 'bg-neon-purple/20 text-neon-purple shadow-sm border border-neon-purple/30 glow-purple'
                    : 'text-gray-300 hover:text-white hover:bg-white/10'
                  }`}
              >
                🎛️ Maintainer
              </button>
            </div>
          </div>

          {/* Benefits */}
          <div className="mt-8 space-y-4">
            <h3 className="text-lg font-semibold text-white">
              {role === 'maintainer' ? 'Maintainer Benefits:' : 'Contributor Benefits:'}
            </h3>
            <ul className="space-y-2 text-sm text-gray-300">
              {role === 'maintainer' ? (
                <>
                  <li className="flex items-center gap-2">
                    <span className="text-neon-green">✓</span>
                    AI-powered issue triage and assignment
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-neon-green">✓</span>
                    Smart contributor matching
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-neon-green">✓</span>
                    Team workload management
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-neon-green">✓</span>
                    Advanced analytics and insights
                  </li>
                </>
              ) : (
                <>
                  <li className="flex items-center gap-2">
                    <span className="text-neon-green">✓</span>
                    Issues matched to your skill level
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-neon-green">✓</span>
                    XP points and achievement system
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-neon-green">✓</span>
                    Supportive community groups
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-neon-green">✓</span>
                    Skill progression tracking
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* GitHub Sign Up Button */}
          <div className="mt-8">
            <button
              onClick={handleGitHubSignUp}
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-white/20 text-sm font-medium rounded-lg text-white bg-white/10 backdrop-blur-sm hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-neon-blue disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 hover:shadow-lg hover:border-neon-blue/50 glow-blue-hover"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Connecting...</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z" clipRule="evenodd" />
                  </svg>
                  <span>Continue with GitHub</span>
                </div>
              )}
            </button>
          </div>

          {/* Sign In Link */}
          <div className="text-center mt-6">
            <p className="text-sm text-gray-300">
              Already have an account?{' '}
              <Link href="/auth/signin" className="font-medium text-neon-blue hover:text-neon-purple transition-colors duration-300">
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}