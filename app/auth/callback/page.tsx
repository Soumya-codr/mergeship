'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AuthCallback() {
    const router = useRouter()
    const [error, setError] = useState('')

    useEffect(() => {
        let timeoutId: NodeJS.Timeout
        let processed = false

        // Fallback timeout after 5 seconds
        timeoutId = setTimeout(() => {
            if (!processed) {
                console.log('Timeout reached, checking session manually...')
                checkSessionAndRedirect()
            }
        }, 5000)

        const checkSessionAndRedirect = async () => {
            if (processed) return
            processed = true

            try {
                const { data: { session }, error: sessionError } = await supabase.auth.getSession()

                console.log('Session check:', session, sessionError)

                if (sessionError) {
                    throw sessionError
                }

                if (!session?.user) {
                    throw new Error('No session found')
                }

                const user = session.user

                // Create/update user in database
                const { error: dbError } = await (supabase as any)
                    .from('users')
                    .upsert({
                        id: user.id,
                        github_id: user.user_metadata.provider_id,
                        github_username: user.user_metadata.user_name,
                        name: user.user_metadata.full_name || user.user_metadata.name,
                        email: user.email,
                        avatar_url: user.user_metadata.avatar_url,
                        role: 'contributor',
                        skill_level: 'BEGINNER',
                        total_xp: 0,
                        level: 1,
                        current_streak: 0,
                        best_streak: 0,
                        total_prs: 0,
                        total_issues: 0,
                        primary_languages: [],
                        frameworks: [],
                        experience_areas: []
                    }, {
                        onConflict: 'id'
                    })

                if (dbError) {
                    console.error('Database error:', dbError)
                    // Continue anyway - might be duplicate
                }

                console.log('Redirecting to dashboard...')
                router.replace('/contributor/dashboard')
            } catch (err: any) {
                console.error('Callback error:', err)
                setError(err.message || 'Authentication failed')
                setTimeout(() => {
                    router.replace('/auth/signin')
                }, 3000)
            }
        }

        // Listen for auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            console.log('Auth event:', event)

            if (event === 'SIGNED_IN' && session?.user && !processed) {
                clearTimeout(timeoutId)
                await checkSessionAndRedirect()
            }
        })

        // Cleanup
        return () => {
            clearTimeout(timeoutId)
            subscription.unsubscribe()
        }
    }, [router])

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-950">
                <div className="text-center">
                    <p className="text-red-400 mb-4">Error: {error}</p>
                    <p className="text-gray-400 text-sm">Redirecting to signin...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-950">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-white">Setting up your account...</p>
                <p className="text-gray-400 text-sm mt-2">Please wait</p>
            </div>
        </div>
    )
}