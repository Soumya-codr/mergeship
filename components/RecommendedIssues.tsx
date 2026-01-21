'use client'

import { useState, useEffect } from 'react'
import { SparklesIcon, TagIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/solid'

interface Issue {
    id: number
    title: string
    url: string
    repoName: string
    labels: string[]
    description: string
    updatedAt: string
    comments: number
    assignees: number
}

interface Activity {
    repoName: string
}

interface RecommendedIssuesProps {
    skillLevel?: string
    languages?: string[]
    recentActivity?: Activity[]
}

export default function RecommendedIssues({ skillLevel = 'BEGINNER', languages = [], recentActivity = [] }: RecommendedIssuesProps) {
    const [issues, setIssues] = useState<Issue[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Create stable activeRepos to prevent infinite loop
    const activeReposString = recentActivity && Array.isArray(recentActivity)
        ? JSON.stringify(Array.from(new Set(recentActivity.map(a => a.repoName).filter(Boolean))).sort())
        : '[]'

    useEffect(() => {
        fetchRecommendations()
    }, [skillLevel, JSON.stringify(languages), activeReposString]) // Use stringified versions for stable comparison

    const fetchRecommendations = async () => {
        setLoading(true)
        setError(null)

        // Extract unique repo names from recent activity (with safety check)
        const activeRepos = recentActivity && Array.isArray(recentActivity)
            ? Array.from(new Set(recentActivity.map(a => a.repoName).filter(Boolean)))
            : []

        console.log('🔍 RecommendedIssues Debug:')
        console.log('- Recent Activity:', recentActivity)
        console.log('- Active Repos:', activeRepos)
        console.log('- Skill Level:', skillLevel)
        console.log('- Languages:', languages)

        try {
            const requestBody = {
                languages,
                skillLevel,
                activeRepos
            }

            console.log('📤 Sending to API:', requestBody)

            const response = await fetch('/api/issues/recommendations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody)
            })

            const data = await response.json()

            console.log('📥 API Response:', data)

            if (data.success) {
                setIssues(data.issues)
            } else {
                setError(data.error || 'Failed to fetch recommendations')
            }
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const getRelativeTime = (timestamp: string) => {
        const date = new Date(timestamp)
        const now = new Date()
        const diffMs = now.getTime() - date.getTime()
        const diffDays = Math.floor(diffMs / 86400000)

        if (diffDays === 0) return 'Today'
        if (diffDays === 1) return 'Yesterday'
        if (diffDays < 7) return `${diffDays}d ago`
        return date.toLocaleDateString()
    }

    if (loading) {
        return (
            <div className="glass-card p-8">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 bg-opacity-20">
                        <SparklesIcon className="w-6 h-6 text-blue-400" />
                    </div>
                    <h3 className="text-2xl font-bold">Recommended For You</h3>
                </div>
                <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-400">Finding issues for you...</p>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="glass-card p-8">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 bg-opacity-20">
                        <SparklesIcon className="w-6 h-6 text-blue-400" />
                    </div>
                    <h3 className="text-2xl font-bold">Recommended For You</h3>
                </div>
                <div className="text-center py-12">
                    <p className="text-red-400">Error: {error}</p>
                    <button onClick={fetchRecommendations} className="mt-4 btn-secondary">
                        Try Again
                    </button>
                </div>
            </div>
        )
    }

    if (issues.length === 0) {
        return (
            <div className="glass-card p-8">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 bg-opacity-20">
                        <SparklesIcon className="w-6 h-6 text-blue-400" />
                    </div>
                    <h3 className="text-2xl font-bold">Recommended For You</h3>
                </div>
                <div className="text-center py-12">
                    <SparklesIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">No recommendations yet</p>
                    <p className="text-sm text-gray-500 mt-2">Sync your data to get personalized issue recommendations</p>
                </div>
            </div>
        )
    }

    return (
        <div className="glass-card p-8">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 bg-opacity-20">
                        <SparklesIcon className="w-6 h-6 text-blue-400" />
                    </div>
                    <h3 className="text-2xl font-bold">Recommended For You</h3>
                </div>
                <button onClick={fetchRecommendations} className="text-sm text-blue-400 hover:text-blue-300">
                    Refresh
                </button>
            </div>

            <div className="space-y-3">
                {issues.slice(0, 5).map((issue) => (
                    <div key={issue.id} className="p-4 rounded-xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 hover:border-blue-500/40 transition-all">
                        <a href={issue.url} target="_blank" rel="noopener noreferrer" className="block">
                            <div className="flex items-start gap-3">
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-medium text-white mb-2 hover:text-blue-400 transition-colors">
                                        {issue.title}
                                    </h4>

                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                        {issue.labels.slice(0, 3).map((label) => (
                                            <span key={label} className="px-2 py-0.5 text-xs rounded-full bg-white/10 border border-white/20 flex items-center gap-1">
                                                <TagIcon className="w-3 h-3" />
                                                {label}
                                            </span>
                                        ))}
                                    </div>

                                    <p className="text-sm text-gray-400 mb-2 line-clamp-2">
                                        {issue.description}
                                    </p>

                                    <div className="flex items-center gap-4 text-xs text-gray-500">
                                        <span>{issue.repoName}</span>
                                        <span>•</span>
                                        <span>{getRelativeTime(issue.updatedAt)}</span>
                                        {issue.comments > 0 && (
                                            <>
                                                <span>•</span>
                                                <span className="flex items-center gap-1">
                                                    <ChatBubbleLeftRightIcon className="w-3 h-3" />
                                                    {issue.comments}
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </div>

                                <svg className="w-5 h-5 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                            </div>
                        </a>
                    </div>
                ))}
            </div>

            {issues.length > 5 && (
                <div className="mt-4 text-center">
                    <p className="text-sm text-gray-500">Showing 5 of {issues.length} recommendations</p>
                </div>
            )}
        </div>
    )
}
