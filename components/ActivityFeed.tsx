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

export default function ActivityFeed({ activities }: ActivityFeedProps) {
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

    // Group activities by repository
    const groupedActivities = activities.reduce((groups, activity) => {
        const repo = activity.repoName
        if (!groups[repo]) {
            groups[repo] = []
        }
        groups[repo].push(activity)
        return groups
    }, {} as Record<string, Activity[]>)

    // Sort repos by most recent activity
    const sortedRepos = Object.keys(groupedActivities).sort((a, b) => {
        const latestA = new Date(groupedActivities[a][0].timestamp).getTime()
        const latestB = new Date(groupedActivities[b][0].timestamp).getTime()
        return latestB - latestA
    })

    return (
        <div className="glass-card p-8">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 bg-opacity-20">
                    <ClockIcon className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="text-2xl font-bold">Recent Activity</h3>
            </div>

            <div className="space-y-6">
                {sortedRepos.slice(0, 5).map((repoName) => (
                    <div key={repoName}>
                        {/* Repository Header */}
                        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
                            <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 1 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 0 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 0 1 1-1h8zM5 12.25v3.25a.25.25 0 0 0 .4.2l1.45-1.087a.25.25 0 0 1 .3 0L8.6 15.7a.25.25 0 0 0 .4-.2v-3.25a.25.25 0 0 0-.25-.25h-3.5a.25.25 0 0 0-.25.25z" />
                            </svg>
                            <span className="font-semibold text-white text-sm">{repoName}</span>
                            <span className="text-xs text-gray-500">({groupedActivities[repoName].length})</span>
                        </div>

                        {/* Activities for this repo */}
                        <div className="space-y-2 ml-6">
                            {groupedActivities[repoName].slice(0, 3).map((activity, index) => (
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
                                            <p className="text-sm font-medium text-white">
                                                {activity.title}
                                            </p>
                                        </div>
                                        <svg className="w-4 h-4 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                        </svg>
                                    </div>
                                </a>
                            ))}
                            {groupedActivities[repoName].length > 3 && (
                                <p className="text-xs text-gray-500 ml-9">+{groupedActivities[repoName].length - 3} more</p>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {sortedRepos.length > 5 && (
                <div className="mt-4 text-center">
                    <p className="text-sm text-gray-500">Showing {sortedRepos.slice(0, 5).length} of {sortedRepos.length} repositories</p>
                </div>
            )}
        </div>
    )
}
