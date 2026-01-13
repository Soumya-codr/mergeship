import { ClockIcon, CodeBracketIcon, ChatBubbleLeftIcon, GitBranchIcon } from '@heroicons/react/24/outline'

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
                return <GitBranchIcon className="w-5 h-5 text-green-400" />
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

    return (
        <div className="glass-card p-8">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 bg-opacity-20">
                    <ClockIcon className="w-6 h-6 text-purple-400" />
                </div>
                <h3 className="text-2xl font-bold">Recent Activity</h3>
            </div>

            <div className="space-y-3">
                {activities.slice(0, 10).map((activity, index) => (
                    <a
                        key={index}
                        href={activity.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`block p-4 rounded-xl bg-gradient-to-r ${getActivityColor(activity.type)} border hover:scale-[1.02] transition-transform`}
                    >
                        <div className="flex items-start gap-3">
                            <div className="mt-1">
                                {getActivityIcon(activity.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-white truncate">
                                    {activity.title}
                                </p>
                                <div className="flex items-center gap-2 mt-1 text-sm text-gray-400">
                                    <span>{activity.repoName}</span>
                                    <span>•</span>
                                    <span>{getRelativeTime(activity.timestamp)}</span>
                                </div>
                            </div>
                            <svg className="w-5 h-5 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                        </div>
                    </a>
                ))}
            </div>

            {activities.length > 10 && (
                <div className="mt-4 text-center">
                    <p className="text-sm text-gray-500">Showing 10 of {activities.length} activities</p>
                </div>
            )}
        </div>
    )
}
