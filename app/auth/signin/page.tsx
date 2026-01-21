'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { toast } from '@/lib/utils'

export default function SignInPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [role, setRole] = useState<'maintainer' | 'contributor'>('contributor')

  useEffect(() => {
    setMounted(true)

    // Check if user is already signed in
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        router.push('/contributor/dashboard')
      }
    }

    checkUser()
  }, [router])

  const handleGitHubSignIn = async () => {
    if (!mounted) return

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
        console.error('GitHub signin error:', error)

        // Better error messages
        if (error.message.includes('Invalid login credentials')) {
          toast.error('GitHub authentication failed. Please try again.')
        } else if (error.message.includes('Email not confirmed')) {
          toast.error('Please confirm your email address first.')
        } else if (error.message.includes('Invalid redirect')) {
          toast.error('Authentication setup issue. Please contact support.')
        } else {
          toast.error(`Sign-in failed: ${error.message}`)
        }
      }
    } catch (error) {
      console.error('Signin error:', error)
      toast.error('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Simple gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-950 to-black" />

      <div className="max-w-md w-full space-y-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="glass-card p-8"
        >
          {/* Logo */}
          <div className="text-center">
            <Link href="/" className="inline-flex items-center gap-2">
              <div className="h-12 w-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">MS</span>
              </div>
              <span className="text-2xl font-bold text-white">MergeShip</span>
            </Link>
          </div>

          {/* Header */}
          <div className="text-center mt-8">
            <h2 className="text-3xl font-bold text-white">
              Welcome back to MergeShip
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Sign in to continue your open source journey
            </p>
          </div>

          {/* Role Selection */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Sign in as:
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setRole('contributor')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-300 ${role === 'contributor'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/50'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
              >
                Contributor
              </button>
              <button
                type="button"
                onClick={() => setRole('maintainer')}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-300 ${role === 'maintainer'
                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/50'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                  }`}
              >
                Maintainer
              </button>
            </div>
          </div>

          {/* GitHub Sign In Button */}
          <div className="mt-6">
            <button
              onClick={handleGitHubSignIn}
              disabled={loading}
              className="btn-premium w-full flex items-center justify-center gap-3 py-4 text-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-gray-800"></div>
                  <span>Connecting to GitHub...</span>
                </>
              ) : (
                <>
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z" clipRule="evenodd" />
                  </svg>
                  <span>Continue with GitHub</span>
                </>
              )}
            </button>
          </div>

          {/* Features */}
          <div className="mt-8 space-y-3">
            <div className="flex items-center gap-3 text-sm text-gray-400">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span>Access to 10,000+ open source projects</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-400">
              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
              <span>AI-powered issue matching</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-400">
              <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
              <span>Gamified contribution tracking</span>
            </div>
          </div>

          {/* Sign Up Link */}
          <div className="text-center mt-8 pt-6 border-t border-gray-800">
            <p className="text-sm text-gray-400">
              Don't have an account?{' '}
              <Link href="/auth/signup" className="font-medium text-blue-400 hover:text-blue-300 transition-colors">
                Sign up for free
              </Link>
            </p>
          </div>
        </motion.div>

        {/* Setup Help */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center"
        >
          <p className="text-xs text-gray-500">
            Having trouble signing in?{' '}
            <Link href="/setup" className="text-blue-400 hover:text-blue-300">
              Check setup guide
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}