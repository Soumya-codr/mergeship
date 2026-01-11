'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AuthCallback() {
    const router = useRouter()

    useEffect(() => {
        const handleAuthCallback = async () => {
            try {
                // Handle the OAuth callback
                const { data, error } = await supabase.auth.getSession()
                
                if (error) {
                    console.error('Auth callback error:', error)
                    router.push('/auth/signin?error=callback_failed')
                    return
                }

                if (data.session) {
                    console.log('Auth successful, redirecting to dashboard')
                    
                    // Start user sync in background (don't wait for it)
                    if (data.session.user.user_metadata?.user_name) {
                        fetch('/api/user/sync', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                userId: data.session.user.id,
                                username: data.session.user.user_metadata.user_name
                            })
                        }).catch(err => console.log('Background sync failed:', err))
                    }

                    // Redirect immediately
                    router.push('/contributor/dashboard')
                } else {
                    console.log('No session found, redirecting to signin')
                    router.push('/auth/signin')
                }
            } catch (error) {
                console.error('Callback processing error:', error)
                // Even if there's an error, try to redirect to dashboard
                router.push('/contributor/dashboard')
            }
        }

        handleAuthCallback()
    }, [router])

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-950">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-gray-400">Completing sign in...</p>
                <p className="text-gray-500 text-sm mt-2">Redirecting to your dashboard</p>
            </div>
        </div>
    )
}
