'use client'

import { useEffect } from 'react'

export default function AuthCallback() {
    useEffect(() => {
        // IMMEDIATE redirect - no checks, no waiting, just GO!
        window.location.replace('/contributor/dashboard')
    }, [])

    // Also add meta redirect as backup
    return (
        <>
            <meta httpEquiv="refresh" content="0;url=/contributor/dashboard" />
            <script dangerouslySetInnerHTML={{
                __html: `window.location.href = '/contributor/dashboard';`
            }} />
            <div className="min-h-screen flex items-center justify-center bg-gray-950">
                <p className="text-white">Redirecting to dashboard...</p>
            </div>
        </>
    )
}