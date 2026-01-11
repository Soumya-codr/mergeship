'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function AuthCallback() {
    const router = useRouter()

    useEffect(() => {
        // IMMEDIATE redirect - no waiting, no checking, just go to dashboard
        console.log('Callback page loaded, redirecting immediately')
        router.replace('/contributor/dashboard')
        
        // Backup redirect in case replace doesn't work
        setTimeout(() => {
            window.location.href = '/contributor/dashboard'
        }, 100)
        
    }, [router])

    // Show minimal loading and redirect immediately
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-950">
            <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                <p className="text-gray-400 text-sm">Redirecting...</p>
            </div>
            <script dangerouslySetInnerHTML={{
                __html: `
                    setTimeout(function() {
                        window.location.href = '/contributor/dashboard';
                    }, 50);
                `
            }} />
        </div>
    )
}
