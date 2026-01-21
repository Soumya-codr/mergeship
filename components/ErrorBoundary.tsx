'use client'

import React, { Component, ReactNode } from 'react'

interface Props {
    children: ReactNode
    fallback?: ReactNode
}

interface State {
    hasError: boolean
    error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props)
        this.state = { hasError: false }
    }

    static getDerivedStateFromError(error: Error): State {
        // IGNORE hydration errors - they're warnings, not critical
        const errorMessage = error.message || ''
        const isHydrationError =
            errorMessage.includes('Hydration') ||
            errorMessage.includes('hydration') ||
            errorMessage.includes('Text content does not match') ||
            errorMessage.includes('did not match')

        // Only catch REAL errors, not hydration warnings
        if (isHydrationError) {
            console.warn('Hydration mismatch detected (non-critical):', error)
            return { hasError: false } // Don't show error UI for hydration issues
        }

        return { hasError: true, error }
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error('ErrorBoundary caught error:', error, errorInfo)
    }

    render() {
        if (this.state.hasError) {
            return this.props.fallback || (
                <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
                    <div className="max-w-md text-center">
                        <h1 className="text-2xl font-bold mb-4">Oops! Something went wrong</h1>
                        {this.state.error && (
                            <div className="mb-4 p-4 bg-red-950/50 border border-red-900 rounded-lg text-left overflow-auto max-h-48">
                                <p className="text-red-200 font-mono text-xs break-all">{this.state.error.toString()}</p>
                            </div>
                        )}
                        <p className="text-gray-400 mb-6">We encountered an error. Please refresh the page.</p>
                        <button
                            onClick={() => window.location.reload()}
                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
                        >
                            Refresh Page
                        </button>
                    </div>
                </div>
            )
        }

        return this.props.children
    }
}
