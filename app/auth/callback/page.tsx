'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AuthCallback() {
    const router = useRouter()
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const handleCallback = async () => {
            try {
                // Get the authenticated user
                const { data: { user }, error: authError } = await supabase.auth.getUser()

                if (authError || !user) {
                    console.error('Auth error:', authError)
                    router.push('/auth/signin')
                    return
                }

                // Check if user exists in database
                const { data: existingUser, error: fetchError } = await supabase
                    .from('users')
                    .select('*')
                    .eq('github_id', user.user_metadata.provider_id)
                    .single()

                if (fetchError && fetchError.code !== 'PGRST116') {
                    console.error('Database fetch error:', fetchError)
                }

                // Create user if doesn't exist
                if (!existingUser) {
                    const { error: insertError } = await (supabase as any)
                        .from('users')
                        .insert({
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
                        })

                    if (insertError) {
                        console.error('Failed to create user:', insertError)
                        setError('Failed to create user profile')
                        return
                    }
                }

                // Successfully authenticated and user exists - redirect to dashboard
                router.push('/contributor/dashboard')
            } catch (err) {
                console.error('Callback error:', err)
                setError('Authentication failed')
            }
        }

        handleCallback()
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
            </div>
        </div>
    )
}