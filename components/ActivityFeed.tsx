'use client'

import { useState } from 'react'
import { ClockIcon, CodeBracketIcon, ChatBubbleLeftIcon, ArrowPathIcon, FunnelIcon } from '@heroicons/react/24/solid'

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

export default function ActivityFeed({ activities = [] }: ActivityFeedProps) {
    const [filter, setFilter] = useState<FilterType>('ALL')
    const [sort, setSort] = useState<SortType>('RECENT')
    const [showAll, setShowAll] = useState(false)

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
                    <p className="text-sm text-gray-500 mt-2">Sync your data to see your latest contributions</p>
                </div>
            </div>
        )
    }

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

    // Limit display
    const displayActivities = showAll ? sortedActivities : sortedActivities.slice(0, 10)

    // Count by type
    const counts = {
        ALL: activities.length,
        PULL_REQUEST: activities.filter(a => a.type === 'PULL_REQUEST').length,
        ISSUE: activities.filter(a => a.type === 'ISSUE').length,
        COMMIT: activities.filter(a => a.type === 'COMMIT').length,
        REVIEW: activities.filter(a => a.type === 'REVIEW').length,
    }

    return (
        <div className="glass-card p-8">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 bg-opacity-20">
                    <ClockIcon className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="text-2xl font-bold">Recent Activity</h3>
            </div>

            {/* Filter Tabs - YouTube Style */}
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-white/10 overflow-x-auto">
                <FunnelIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />

                <button
                    onClick={() => setFilter('ALL')}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'ALL'
                        ? 'bg-white/20 text-white'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    All ({counts.ALL})
                </button>

                <button
                    onClick={() => setFilter('PULL_REQUEST')}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'PULL_REQUEST'
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    PRs ({counts.PULL_REQUEST})
                </button>

                <button
                    onClick={() => setFilter('ISSUE')}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'ISSUE'
                            ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                            : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    Issues ({counts.ISSUE})
                </button>

                <button
                    onClick={() => setFilter('COMMIT')}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'COMMIT'
                        ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    Commits ({counts.COMMIT})
                </button>

                <button
                    onClick={() => setFilter('REVIEW')}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'REVIEW'
                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    Reviews ({counts.REVIEW})
                </button>
            </div>

            {/* Sort Toggle */}
            <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-gray-400">
                    {filteredActivities.length} {filter === 'ALL' ? 'activities' : getActivityLabel(filter as any).toLowerCase() + 's'}
                </p>
                <div className="flex gap-2">
                    <button
                        onClick={() => setSort('RECENT')}
                        className={`px-3 py-1 rounded text-xs font-medium transition-all ${sort === 'RECENT'
                            ? 'bg-white/20 text-white'
                            : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Recent
                    </button>
                    <button
                        onClick={() => setSort('OLDEST')}
                        className={`px-3 py-1 rounded text-xs font-medium transition-all ${sort === 'OLDEST'
                            ? 'bg-white/20 text-white'
                            : 'text-gray-400 hover:text-white'
                            }`}
                    >
                        Oldest
                    </button>
                </div>
            </div>

            {/* Activities List */}
            <div className="space-y-2">
                {displayActivities.map((activity, index) => (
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
                                <p className="text-sm font-medium text-white mb-1">
                                    {activity.title}
                                </p>
                                <p className="text-xs text-gray-400">
                                    {activity.repoName}
                                </p>
                            </div>
                            <svg className="w-4 h-4 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                        </div>
                    </a>
                ))}
            </div>

            {/* Show More/Less Button */}
            {
                sortedActivities.length > 10 && (
                    <div className="mt-4 text-center">
                        <button
                            onClick={() => setShowAll(!showAll)}
                            className="text-sm text-blue-400 hover:text-blue-300 font-medium"
                        >
                            {showAll
                                ? `Show Less ↑`
                                : `Show All ${sortedActivities.length - 10} More ↓`
                            }
                        </button>
                    </div>
                )
            }
        </div >
    )
}
