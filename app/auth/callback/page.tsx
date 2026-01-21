'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

export default function AuthCallback() {
    const router = useRouter()
    const searchParams = useSearchParams()

    useEffect(() => {
        // Get the role from query parameters
        const role = searchParams.get('role')

        // Redirect based on role
        const timer = setTimeout(() => {
            if (role === 'maintainer') {
                router.replace('/maintainer/onboarding')
            } else {
                // Default to contributor
                router.replace('/contributor/dashboard')
            }
        }, 100)

        return () => clearTimeout(timer)
    }, [router, searchParams])

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-950">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-white">Completing sign in...</p>
            </div>
        </div>
    )
}