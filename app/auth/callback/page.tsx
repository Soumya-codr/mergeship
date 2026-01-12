'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AuthCallback() {
    const router = useRouter()
    const [error, setError] = useState('')

    useEffect(() => {
        // Listen for auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            console.log('Auth event:', event, session)

            if (event === 'SIGNED_IN' && session?.user) {
                const user = session.user

                try {
                    // Create user in database (ignore if already exists)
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
                            onConflict: 'id',
                            ignoreDuplicates: false
                        })

                    if (dbError) {
                        console.error('Database error:', dbError)
                        // Continue anyway - user might already exist
                    }

                    // Redirect to dashboard
                    console.log('Redirecting to dashboard...')
                    router.replace('/contributor/dashboard')
                } catch (err) {
                    console.error('Error creating user:', err)
                    setError('Failed to setup account')
                }
            } else if (event === 'SIGNED_OUT') {
                router.replace('/auth/signin')
            }
        })

        // Cleanup subscription
        return () => {
            subscription.unsubscribe()
        }
    }, [router])

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-950">
                <div className="text-center">
                    <p className="text-red-400 mb-4">{error}</p>
                    <button
                        onClick={() => router.push('/auth/signin')}
                        className="text-blue-400 hover:underline"
                    >
                        Back to signin
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-950">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-white">Setting up your account...</p>
                <p className="text-gray-400 text-sm mt-2">This may take a few seconds</p>
            </div>
        </div>
    )
}