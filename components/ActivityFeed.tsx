'use client'

import { useState, useMemo, useEffect } from 'react'
import { ClockIcon, CodeBracketIcon, ChatBubbleLeftIcon, ArrowPathIcon, FunnelIcon, ChevronDownIcon } from '@heroicons/react/24/solid'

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
    const [selectedOrg, setSelectedOrg] = useState<string>('ALL')
    const [selectedRepo, setSelectedRepo] = useState<string>('ALL')
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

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
                    <p className="text-sm text-gray-500 mt-2">Sync your data to see your entire GitHub history</p>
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
        const diffMonths = Math.floor(diffDays / 30)
        const diffYears = Math.floor(diffDays / 365)

        if (diffMins < 60) return `${diffMins}m ago`
        if (diffHours < 24) return `${diffHours}h ago`
        if (diffDays < 30) return `${diffDays}d ago`
        if (diffMonths < 12) return `${diffMonths}mo ago`
        return `${diffYears}y ago`
    }

    // Extract unique orgs and repos
    const { orgs, repos } = useMemo(() => {
        const orgSet = new Set<string>()
        const repoSet = new Set<string>()

        activities.forEach(a => {
            const [org, repo] = a.repoName.split('/')
            if (org) orgSet.add(org)
            if (a.repoName) repoSet.add(a.repoName)
        })

        return {
            orgs: Array.from(orgSet).sort(),
            repos: Array.from(repoSet).sort()
        }
    }, [activities])

    // Multi-level filtering
    let filteredActivities = activities

    // Filter by type
    if (filter !== 'ALL') {
        filteredActivities = filteredActivities.filter(a => a.type === filter)
    }

    // Filter by org
    if (selectedOrg !== 'ALL') {
        filteredActivities = filteredActivities.filter(a =>
            a.repoName.startsWith(selectedOrg + '/')
        )
    }

    // Filter by repo
    if (selectedRepo !== 'ALL') {
        filteredActivities = filteredActivities.filter(a => a.repoName === selectedRepo)
    }

    // Sort
    const sortedActivities = [...filteredActivities].sort((a, b) => {
        const timeA = new Date(a.timestamp).getTime()
        const timeB = new Date(b.timestamp).getTime()
        return sort === 'RECENT' ? timeB - timeA : timeA - timeB
    })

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
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 bg-opacity-20">
                        <ClockIcon className="w-6 h-6 text-purple-400" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold">Complete GitHub History</h3>
                        <p className="text-sm text-gray-400">All {activities.length} activities since account creation</p>
                    </div>
                </div>
            </div>

            {/* Primary Filter Tabs */}
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-white/10 overflow-x-auto">
                <FunnelIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />

                <button
                    onClick={() => { setFilter('ALL'); setSelectedOrg('ALL'); setSelectedRepo('ALL') }}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'ALL'
                        ? 'bg-white/20 text-white'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    All ({counts.ALL})
                </button>

                <button
                    onClick={() => { setFilter('PULL_REQUEST'); setSelectedOrg('ALL'); setSelectedRepo('ALL') }}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'PULL_REQUEST'
                        ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    PRs ({counts.PULL_REQUEST})
                </button>

                <button
                    onClick={() => { setFilter('ISSUE'); setSelectedOrg('ALL'); setSelectedRepo('ALL') }}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'ISSUE'
                        ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    Issues ({counts.ISSUE})
                </button>

                <button
                    onClick={() => { setFilter('COMMIT'); setSelectedOrg('ALL'); setSelectedRepo('ALL') }}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'COMMIT'
                        ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    Commits ({counts.COMMIT})
                </button>

                <button
                    onClick={() => { setFilter('REVIEW'); setSelectedOrg('ALL'); setSelectedRepo('ALL') }}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap ${filter === 'REVIEW'
                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                        }`}
                >
                    Reviews ({counts.REVIEW})
                </button>
            </div>

            {/* Secondary Filters - Org & Repo */}
            <div className="flex items-center gap-3 mb-4">
                {/* Organization Filter */}
                <div className="relative">
                    <select
                        value={selectedOrg}
                        onChange={(e) => { setSelectedOrg(e.target.value); setSelectedRepo('ALL') }}
                        className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-sm text-white appearance-none pr-8 hover:bg-white/15 transition-colors cursor-pointer"
                    >
                        <option value="ALL" className="bg-gray-900">All Organizations</option>
                        {orgs.map(org => (
                            <option key={org} value={org} className="bg-gray-900">{org}</option>
                        ))}
                    </select>
                    <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {/* Repository Filter */}
                <div className="relative">
                    <select
                        value={selectedRepo}
                        onChange={(e) => setSelectedRepo(e.target.value)}
                        className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-sm text-white appearance-none pr-8 hover:bg-white/15 transition-colors cursor-pointer"
                        disabled={selectedOrg !== 'ALL'}
                    >
                        <option value="ALL" className="bg-gray-900">All Repositories</option>
                        {repos
                            .filter(repo => selectedOrg === 'ALL' || repo.startsWith(selectedOrg + '/'))
                            .map(repo => (
                                <option key={repo} value={repo} className="bg-gray-900">{repo}</option>
                            ))
                        }
                    </select>
                    <ChevronDownIcon className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {/* Sort Toggle */}
                <div className="flex gap-2 ml-auto">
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

            {/* Results Count */}
            <p className="text-sm text-gray-400 mb-4">
                Showing {sortedActivities.length} of {activities.length} activities
            </p>

            {/* Activities List - NO LIMIT! */}
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
                {sortedActivities.map((activity, index) => (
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

            {sortedActivities.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                    No activities match your filters
                </div>
            )}
        </div>
    )
}
