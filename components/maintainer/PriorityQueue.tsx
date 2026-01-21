import React from 'react';
import { AlertCircle, Clock, User, Tag } from 'lucide-react';

interface Issue {
    id: string;
    github_id: number;
    number: number;
    title: string;
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    created_at: string;
    author: string;
    labels: string[];
    repositories: {
        name: string;
        full_name: string;
    };
    ai_analysis?: {
        summary: string;
        suggested_assignee?: {
            github_username: string;
        };
        recommended_actions: Array<{
            action: string;
            target?: string;
            value?: string;
            reason: string;
        }>;
    };
}

interface PriorityQueueProps {
    issues: Issue[];
    onAssign?: (issueId: string, assignee: string) => void;
    onViewDetails?: (issueId: string) => void;
}

const priorityConfig = {
    CRITICAL: {
        icon: '🚨',
        color: 'red',
        bgColor: 'bg-red-500/10',
        borderColor: 'border-red-500/30',
        textColor: 'text-red-400',
        label: 'Critical',
    },
    HIGH: {
        icon: '🟡',
        color: 'yellow',
        bgColor: 'bg-yellow-500/10',
        borderColor: 'border-yellow-500/30',
        textColor: 'text-yellow-400',
        label: 'High',
    },
    MEDIUM: {
        icon: '🟢',
        color: 'blue',
        bgColor: 'bg-blue-500/10',
        borderColor: 'border-blue-500/30',
        textColor: 'text-blue-400',
        label: 'Medium',
    },
    LOW: {
        icon: '⚪',
        color: 'gray',
        bgColor: 'bg-gray-500/10',
        borderColor: 'border-gray-500/30',
        textColor: 'text-gray-400',
        label: 'Low',
    },
};

export default function PriorityQueue({
    issues,
    onAssign,
    onViewDetails,
}: PriorityQueueProps) {
    const getTimeAgo = (timestamp: string) => {
        const now = new Date();
        const created = new Date(timestamp);
        const diffHours = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60));

        if (diffHours < 1) return `${Math.floor(diffHours * 60)} minutes ago`;
        if (diffHours < 24) return `${diffHours} hours ago`;
        return `${Math.floor(diffHours / 24)} days ago`;
    };

    return (
        <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white flex items-center space-x-2">
                    <AlertCircle className="w-5 h-5 text-red-400" />
                    <span>Priority Queue</span>
                </h2>
                <span className="text-sm text-gray-400">{issues.length} issues need attention</span>
            </div>

            <div className="space-y-4">
                {issues.length === 0 ? (
                    <div className="text-center py-12">
                        <AlertCircle className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">No issues in priority queue</p>
                        <p className="text-gray-500 text-sm mt-2">
                            All issues are triaged! Great work! 🎉
                        </p>
                    </div>
                ) : (
                    issues.slice(0, 5).map((issue) => {
                        const config = priorityConfig[issue.priority];

                        return (
                            <div
                                key={issue.id}
                                className={`${config.bgColor} border ${config.borderColor} rounded-lg p-4 transition-all hover:border-opacity-50`}
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <span className="text-lg">{config.icon}</span>
                                            <span className={`text-xs font-semibold ${config.textColor} uppercase`}>
                                                {config.label}
                                            </span>
                                            <span className="text-xs text-gray-500">•</span>
                                            <span className="text-xs text-gray-400">
                                                {issue.repositories?.name} #{issue.number}
                                            </span>
                                        </div>

                                        <h3 className="text-white font-medium mb-2">{issue.title}</h3>

                                        {issue.ai_analysis && (
                                            <p className="text-gray-400 text-sm mb-3">{issue.ai_analysis.summary}</p>
                                        )}

                                        <div className="flex flex-wrap items-center gap-2 mb-3">
                                            <div className="flex items-center space-x-1 text-xs text-gray-400">
                                                <Clock className="w-3 h-3" />
                                                <span>{getTimeAgo(issue.created_at)}</span>
                                            </div>
                                            <div className="flex items-center space-x-1 text-xs text-gray-400">
                                                <User className="w-3 h-3" />
                                                <span>{issue.author}</span>
                                            </div>
                                            {issue.labels && issue.labels.length > 0 && (
                                                <div className="flex items-center space-x-1">
                                                    <Tag className="w-3 h-3 text-gray-400" />
                                                    <div className="flex gap-1">
                                                        {issue.labels.slice(0, 3).map((label, idx) => (
                                                            <span
                                                                key={idx}
                                                                className="px-2 py-0.5 bg-gray-700/50 text-gray-300 text-xs rounded"
                                                            >
                                                                {label}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {issue.ai_analysis?.suggested_assignee && (
                                            <div className="mb-3 p-2 bg-gray-800/50 rounded border border-gray-700/50">
                                                <p className="text-xs text-gray-400 mb-1">🎯 Suggested assignee:</p>
                                                <p className="text-sm text-blue-400 font-medium">
                                                    @{issue.ai_analysis.suggested_assignee.github_username}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    {issue.ai_analysis?.suggested_assignee && onAssign && (
                                        <button
                                            onClick={() =>
                                                onAssign(
                                                    issue.id,
                                                    issue.ai_analysis!.suggested_assignee!.github_username
                                                )
                                            }
                                            className="px-3 py-1.5 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600 transition-colors"
                                        >
                                            👤 Assign to{' '}
                                            {issue.ai_analysis.suggested_assignee.github_username}
                                        </button>
                                    )}
                                    {onViewDetails && (
                                        <button
                                            onClick={() => onViewDetails(issue.id)}
                                            className="px-3 py-1.5 bg-gray-700 text-white text-xs rounded-lg hover:bg-gray-600 transition-colors"
                                        >
                                            🔍 Review
                                        </button>
                                    )}
                                    <button className="px-3 py-1.5 bg-gray-700 text-white text-xs rounded-lg hover:bg-gray-600 transition-colors">
                                        💬 Comment
                                    </button>
                                    <button className="px-3 py-1.5 bg-gray-700 text-white text-xs rounded-lg hover:bg-gray-600 transition-colors">
                                        🏷️ Label
                                    </button>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {issues.length > 5 && (
                <button className="w-full mt-4 px-4 py-2 bg-gray-700/50 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm">
                    View All {issues.length} Issues →
                </button>
            )}
        </div>
    );
}
