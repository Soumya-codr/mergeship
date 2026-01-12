'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AuthCallback() {
    const router = useRouter()

    useEffect(() => {
        const handleCallback = async () => {
            try {
                // Supabase automatically handles the OAuth callback and sets the session
                // We just need to wait a moment for it to complete
                await new Promise(resolve => setTimeout(resolve, 1000))

                // Check if we have a session now
                const { data: { session }, error } = await supabase.auth.getSession()

                if (error || !session?.user) {
                    console.error('No session found:', error)
                    router.push('/auth/signin?error=auth_failed')
                    return
                }

                const user = session.user

                // Try to create user in database (will be ignored if exists due to unique constraints)
                await (supabase as any)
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
                    .select()
                    .single()

                // Redirect to dashboard (ignore insert errors - user might already exist)
                router.push('/contributor/dashboard')
            } catch (err) {
                console.error('Callback error:', err)
                router.push('/auth/signin?error=callback_failed')
            }
        }

        handleCallback()
    }, [router])

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-950">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-white">Completing sign in...</p>
            </div>
        </div>
    )
}