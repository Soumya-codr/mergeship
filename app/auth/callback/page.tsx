'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AuthCallback() {
    const router = useRouter()

    useEffect(() => {
        // Handle the auth callback and redirect quickly
        const handleAuthCallback = async () => {
            try {
                // Get the session from the URL hash
                const { data: { session }, error } = await supabase.auth.getSession()
                
                if (error) {
                    console.error('Auth error:', error)
                    router.push('/auth/signin?error=callback_failed')
                    return
                }

                if (session) {
                    // Try to sync in background (don't wait for it)
                    fetch('/api/user/sync', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            userId: session.user.id,
                            username: session.user.user_metadata.user_name
                        })
                    }).catch(err => console.log('Sync failed:', err))

                    // Redirect immediately without waiting for sync
                    router.push('/contributor/dashboard')
                } else {
                    // No session, redirect to sign in
                    router.push('/auth/signin')
                }
            } catch (error) {
                console.error('Callback error:', error)
                router.push('/contributor/dashboard') // Redirect anyway
            }
        }

        // Add a timeout to prevent infinite loading
        const timeout = setTimeout(() => {
            console.log('Callback timeout, redirecting...')
            router.push('/contributor/dashboard')
        }, 5000) // 5 second timeout

        handleAuthCallback()

        return () => clearTimeout(timeout)
    }, [router])

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-950">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-gray-400">Completing sign in...</p>
                <p className="text-gray-500 text-sm mt-2">Setting up your dashboard</p>
            </div>
        </div>
    )
}
