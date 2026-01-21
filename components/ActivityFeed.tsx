'use client'

import { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { ClockIcon, CodeBracketIcon, ChatBubbleLeftIcon, ArrowPathIcon } from '@heroicons/react/24/solid'

interface Activity {
    type: 'COMMIT' | 'PULL_REQUEST' | 'ISSUE' | 'REVIEW'
    title: string
    repoName: string
    timestamp: string
    url: string
}

interface ActivityFeedProps {
    activities?: Activity[]
}

type FilterType = 'ALL' | 'PULL_REQUEST' | 'ISSUE' | 'COMMIT' | 'REVIEW'
type SortType = 'RECENT' | 'OLDEST'

const ITEMS_PER_PAGE = 20

export default function ActivityFeed({ activities = [] }: ActivityFeedProps) {
    const [mounted, setMounted] = useState(false)
    const [filter, setFilter] = useState<FilterType>('ALL')
    const [sort, setSort] = useState<SortType>('RECENT')
    const [viewMode, setViewMode] = useState<'list' | 'grouped'>('list')
    const [expandedRepos, setExpandedRepos] = useState<Set<string>>(new Set())

    // Infinite scroll states
    const [displayedCount, setDisplayedCount] = useState(ITEMS_PER_PAGE)
    const [isLoadingMore, setIsLoadingMore] = useState(false)
    const observerTarget = useRef<HTMLDivElement>(null)

    // Filter activities
    const filteredActivities = filter === 'ALL'
        ? activities
        : activities.filter(a => a.type === filter)

    // Sort activities
    const sortedActivities = [...filteredActivities].sort((a, b) => {
        const timeA = new Date(a.timestamp).getTime()
        const timeB = new Date(b.timestamp).getTime()
        return sort === 'RECENT' ? timeB - timeA : timeA - timeB
    })

    // Infinite scroll: only show displayedCount items
    const displayedActivities = sortedActivities.slice(0, displayedCount)
    const hasMore = displayedCount < sortedActivities.length

    // Load more activities
    const loadMore = useCallback(() => {
        if (isLoadingMore || !hasMore) return

        setIsLoadingMore(true)
        // Simulate loading delay for smooth UX
        setTimeout(() => {
            setDisplayedCount(prev => Math.min(prev + ITEMS_PER_PAGE, sortedActivities.length))
            setIsLoadingMore(false)
        }, 300)
    }, [isLoadingMore, hasMore, sortedActivities.length])

    // Mount check
    useEffect(() => {
        setMounted(true)
    }, [])

    // Intersection Observer for infinite scroll
    useEffect(() => {
        if (!mounted) return // Safe inside effect

        const observer = new IntersectionObserver(
            entries => {
                if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
                    loadMore()
                }
            },
            { threshold: 0.1 }
        )

        const currentTarget = observerTarget.current
        if (currentTarget) {
            observer.observe(currentTarget)
        }

        return () => {
            if (currentTarget) {
                observer.unobserve(currentTarget)
            }
        }
    }, [hasMore, isLoadingMore, loadMore, mounted])

    // Reset displayed count when filter/sort changes
    useEffect(() => {
        setDisplayedCount(ITEMS_PER_PAGE)
    }, [filter, sort])

    const getActivityIcon = (type: Activity['type']) => {
        switch (type) {
            case 'PULL_REQUEST':
                return <ArrowPathIcon className="w-5 h-5 text-green-400" />
            case 'ISSUE':
                return <ChatBubbleLeftIcon className="w-5 h-5 text-orange-400" />
            case 'COMMIT':
                return <CodeBracketIcon className="w-5 h-5 text-blue-400" />
            case 'REVIEW':
                return <ChatBubbleLeftIcon className="w-5 h-5 text-purple-400" />
        }
    }

    const getActivityColor = (type: Activity['type']) => {
        switch (type) {
            case 'PULL_REQUEST':
                return 'from-green-500/20 to-emerald-500/20 border-green-500/30'
            case 'ISSUE':
                return 'from-orange-500/20 to-red-500/20 border-orange-500/30'
            case 'COMMIT':
                return 'from-blue-500/20 to-cyan-500/20 border-blue-500/30'
            case 'REVIEW':
                return 'from-purple-500/20 to-pink-500/20 border-purple-500/30'
        }
    }

    const getActivityLabel = (type: Activity['type']) => {
        switch (type) {
            case 'PULL_REQUEST':
                return 'Pull Request'
            case 'ISSUE':
                return 'Issue'
            case 'COMMIT':
                return 'Commit'
            case 'REVIEW':
                return 'Review'
        }
    }

    const getRelativeTime = (timestamp: string) => {
        const date = new Date(timestamp)
        const now = new Date()
        const diffMs = now.getTime() - date.getTime()
        const diffMins = Math.floor(diffMs / 60000)
        const diffHours = Math.floor(diffMs / 3600000)
        const diffDays = Math.floor(diffMs / 86400000)

        if (diffMins < 60) return `${diffMins}m ago`
        if (diffHours < 24) return `${diffHours}h ago`
        if (diffDays < 7) return `${diffDays}d ago`
        return date.toLocaleDateString()
    }

    // Group displayed activities by repository (for grouped view)
    const groupedByRepo = displayedActivities.reduce((acc, activity) => {
        if (!acc[activity.repoName]) {
            acc[activity.repoName] = []
        }
        acc[activity.repoName].push(activity)
        return acc
    }, {} as Record<string, typeof sortedActivities>)

    const toggleRepo = (repo: string) => {
        const newExpanded = new Set(expandedRepos)
        if (newExpanded.has(repo)) {
            newExpanded.delete(repo)
        } else {
            newExpanded.add(repo)
        }
        setExpandedRepos(newExpanded)
    }

    // --- RENDER LOGIC ---

    if (!mounted) {
        return <div className="glass-card p-8"><p className="text-gray-400">Loading...</p></div>
    }

    if (!activities || activities.length === 0) {
        return (
            <div className="glass-card p-8">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 bg-opacity-20">
                        <ClockIcon className="w-6 h-6 text-purple-400" />
                    </div>
                    <h3 className="text-2xl font-bold">Recent Activity</h3>
                </div>
                <div className="text-center py-12">
                    <ClockIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">No recent activity yet</p>
                    <p className="text-sm text-gray-500 mt-2">Sync your data to see your recent GitHub activity</p>
                </div>
            </div>
        )
    }

    return (
        <div className="glass-card p-8">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 bg-opacity-20">
                    <ClockIcon className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                    <h3 className="text-2xl font-bold">Recent Activity</h3>
                    <p className="text-sm text-gray-400">{activities.length} recent activities</p>
                </div>
            </div>

            {/* Filter Tabs - YouTube Style */}
            <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
                <button
                    onClick={() => setFilter('ALL')}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'ALL' ? 'bg-white/20 text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    All
                </button>
                <button
                    onClick={() => setFilter('PULL_REQUEST')}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'PULL_REQUEST' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    PRs
                </button>
                <button
                    onClick={() => setFilter('ISSUE')}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'ISSUE' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    Issues
                </button>
                <button
                    onClick={() => setFilter('COMMIT')}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'COMMIT' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    Commits
                </button>
                <button
                    onClick={() => setFilter('REVIEW')}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'REVIEW' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    Reviews
                </button>
            </div>

            {/* Sort & Count */}
            <div className="flex items-center justify-between mb-4 text-sm">
                <div className="flex items-center gap-3">
                    <p className="text-gray-400">
                        {displayedActivities.length} of {sortedActivities.length} activities
                        {isLoadingMore && <span className="ml-2 text-xs text-blue-400">Loading...</span>}
                    </p>
                    <div className="flex gap-1 bg-white/5 rounded p-1">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`px-2 py-0.5 rounded text-xs transition-all ${viewMode === 'list' ? 'bg-white/20 text-white' : 'text-gray-400'
                                }`}
                        >
                            List
                        </button>
                        <button
                            onClick={() => setViewMode('grouped')}
                            className={`px-2 py-0.5 rounded text-xs transition-all ${viewMode === 'grouped' ? 'bg-white/20 text-white' : 'text-gray-400'
                                }`}
                        >
                            By Repo
                        </button>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setSort('RECENT')}
                        className={`px-3 py-1 rounded text-xs font-medium transition-all ${sort === 'RECENT' ? 'bg-white/20 text-white' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Recent
                    </button>
                    <button
                        onClick={() => setSort('OLDEST')}
                        className={`px-3 py-1 rounded text-xs font-medium transition-all ${sort === 'OLDEST' ? 'bg-white/20 text-white' : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Oldest
                    </button>
                </div>
            </div>

            {/* Activities List - Conditional View with Infinite Scroll */}
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                {viewMode === 'list' ? (
                    // LIST VIEW
                    displayedActivities.map((activity, index) => (
                        <a
                            key={index}
                            href={activity.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`block p-3 rounded-lg bg-gradient-to-r ${getActivityColor(activity.type)} border hover:scale-[1.01] transition-transform`}
                        >
                            <div className="flex items-start gap-3">
                                <div className="p-1.5 rounded bg-black/20">
                                    {getActivityIcon(activity.type)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-white/10 border border-white/20">
                                            {getActivityLabel(activity.type)}
                                        </span>
                                        <span className="text-xs text-gray-400">{getRelativeTime(activity.timestamp)}</span>
                                    </div>
                                    <p className="text-sm font-medium text-white mb-1">{activity.title}</p>
                                    <p className="text-xs text-gray-400">{activity.repoName}</p>
                                </div>
                                <svg className="w-4 h-4 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                            </div>
                        </a>
                    ))
                ) : (
                    // GROUPED VIEW BY REPO
                    Object.entries(groupedByRepo).map(([repoName, repoActivities]) => (
                        <div key={repoName} className="mb-2">
                            <button
                                onClick={() => toggleRepo(repoName)}
                                className="w-full flex items-center justify-between p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-all border border-white/10"
                            >
                                <div className="flex items-center gap-2">
                                    <span className="text-lg">
                                        {expandedRepos.has(repoName) ? '▼' : '▶'}
                                    </span>
                                    <span className="font-medium text-white">{repoName}</span>
                                    <span className="px-2 py-0.5 text-xs rounded-full bg-white/10 text-gray-400">
                                        {repoActivities.length}
                                    </span>
                                </div>
                            </button>

                            {expandedRepos.has(repoName) && (
                                <div className="mt-1 ml-4 space-y-1">
                                    {repoActivities.map((activity, index) => (
                                        <a
                                            key={index}
                                            href={activity.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`block p-2 rounded bg-gradient-to-r ${getActivityColor(activity.type)} border hover:scale-[1.01] transition-transform`}
                                        >
                                            <div className="flex items-start gap-2">
                                                <div className="p-1 rounded bg-black/20">
                                                    {getActivityIcon(activity.type)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-0.5">
                                                        <span className="px-1.5 py-0.5 text-xs font-semibold rounded-full bg-white/10">
                                                            {getActivityLabel(activity.type)}
                                                        </span>
                                                        <span className="text-xs text-gray-400">{getRelativeTime(activity.timestamp)}</span>
                                                    </div>
                                                    <p className="text-sm font-medium text-white">{activity.title}</p>
                                                </div>
                                            </div>
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))
                )}

                {/* Infinite Scroll Observer Target */}
                {hasMore && (
                    <div ref={observerTarget} className="py-4 text-center">
                        {isLoadingMore ? (
                            <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
                                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-blue-500"></div>
                                Loading more...
                            </div>
                        ) : (
                            <p className="text-xs text-gray-500">Scroll to load more</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
