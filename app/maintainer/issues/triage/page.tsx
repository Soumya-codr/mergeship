'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    AlertCircle,
    Filter,
    Search,
    Tag,
    User,
    Clock,
    GitBranch,
} from 'lucide-react';

interface Issue {
    id: string;
    github_id: number;
    number: number;
    title: string;
    body?: string;
    priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
    difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT';
    created_at: string;
    author: string;
    labels: string[];
    triage_status: string;
    repositories: {
        name: string;
        full_name: string;
        language?: string;
    };
    ai_analysis?: {
        summary: string;
        suggested_assignee?: {
            id: string;
            github_username: string;
        };
        suggested_priority: string;
        recommended_actions: Array<{
            action: string;
            target?: string;
            value?: string;
            reason: string;
        }>;
    };
}

interface Categorized {
    critical: Issue[];
    high: Issue[];
    medium: Issue[];
    low: Issue[];
}

const priorityConfig = {
    CRITICAL: {
        icon: '🚨',
        color: 'red',
        bgColor: 'bg-red-500/10',
        borderColor: 'border-red-500/30',
        textColor: 'text-red-400',
    },
    HIGH: {
        icon: '🟡',
        color: 'yellow',
        bgColor: 'bg-yellow-500/10',
        borderColor: 'border-yellow-500/30',
        textColor: 'text-yellow-400',
    },
    MEDIUM: {
        icon: '🟢',
        color: 'blue',
        bgColor: 'bg-blue-500/10',
        borderColor: 'border-blue-500/30',
        textColor: 'text-blue-400',
    },
    LOW: {
        icon: '⚪',
        color: 'gray',
        bgColor: 'bg-gray-500/10',
        borderColor: 'border-gray-500/30',
        textColor: 'text-gray-400',
    },
};

export default function TriagePage() {
    const router = useRouter();
    const [issues, setIssues] = useState<Issue[]>([]);
    const [categorized, setCategorized] = useState<Categorized | null>(null);
    const [summary, setSummary] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [selectedPriority, setSelectedPriority] = useState<string>('all');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchTriageIssues();
    }, []);

    const fetchTriageIssues = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/maintainer/issues/triage');
            if (response.ok) {
                const data = await response.json();
                setIssues(data.issues || []);
                setCategorized(data.categorized || null);
                setSummary(data.summary || null);
            }
        } catch (error) {
            console.error('Error fetching triage issues:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleBulkAssign = () => {
        console.log('Bulk assign');
    };

    const handleBulkLabel = () => {
        console.log('Bulk label');
    };

    const getTimeAgo = (timestamp: string) => {
        const now = new Date();
        const created = new Date(timestamp);
        const diffHours = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60));

        if (diffHours < 1) return `${Math.floor(diffHours * 60)} minutes ago`;
        if (diffHours < 24) return `${diffHours} hours ago`;
        return `${Math.floor(diffHours / 24)} days ago`;
    };

    const filteredIssues = issues.filter((issue) => {
        const matchesSearch =
            issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            issue.repositories.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesPriority =
            selectedPriority === 'all' ||
            issue.ai_analysis?.suggested_priority === selectedPriority;
        return matchesSearch && matchesPriority;
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading triage queue...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            {/* Header */}
            <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
                                <AlertCircle className="w-7 h-7 text-red-400" />
                                <span>Issue Triage</span>
                            </h1>
                            <p className="text-gray-400 text-sm mt-1">
                                AI-powered issue categorization and assignment
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={handleBulkLabel}
                                className="flex items-center space-x-2 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
                            >
                                <Tag className="w-4 h-4" />
                                <span>Bulk Label</span>
                            </button>
                            <button
                                onClick={handleBulkAssign}
                                className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                            >
                                <User className="w-4 h-4" />
                                <span>Bulk Assign</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Summary Cards */}
                {summary && (
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
                        <div className="bg-gradient-to-br from-gray-500/10 to-gray-600/5 border border-gray-500/20 rounded-xl p-4">
                            <p className="text-gray-400 text-sm mb-1">Total Issues</p>
                            <p className="text-3xl font-bold text-white">{summary.total}</p>
                        </div>
                        <div className="bg-gradient-to-br from-red-500/10 to-red-600/5 border border-red-500/20 rounded-xl p-4">
                            <p className="text-gray-400 text-sm mb-1">🚨 Critical</p>
                            <p className="text-3xl font-bold text-red-400">{summary.critical}</p>
                        </div>
                        <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border border-yellow-500/20 rounded-xl p-4">
                            <p className="text-gray-400 text-sm mb-1">🟡 High</p>
                            <p className="text-3xl font-bold text-yellow-400">{summary.high}</p>
                        </div>
                        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 rounded-xl p-4">
                            <p className="text-gray-400 text-sm mb-1">🟢 Medium</p>
                            <p className="text-3xl font-bold text-blue-400">{summary.medium}</p>
                        </div>
                        <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/20 rounded-xl p-4">
                            <p className="text-gray-400 text-sm mb-1">Needs Assignment</p>
                            <p className="text-3xl font-bold text-purple-400">{summary.needs_assignment}</p>
                        </div>
                    </div>
                )}

                {/* Filters */}
                <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-6 backdrop-blur-sm mb-8">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search issues..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                            />
                        </div>
                        <div className="flex items-center space-x-2">
                            <Filter className="w-5 h-5 text-gray-400" />
                            <select
                                value={selectedPriority}
                                onChange={(e) => setSelectedPriority(e.target.value)}
                                className="px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                            >
                                <option value="all">All Priorities</option>
                                <option value="CRITICAL">Critical</option>
                                <option value="HIGH">High</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="LOW">Low</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Issues List */}
                <div className="space-y-4">
                    {filteredIssues.map((issue) => {
                        const config = priorityConfig[issue.ai_analysis?.suggested_priority as keyof typeof priorityConfig] || priorityConfig.MEDIUM;

                        return (
                            <div
                                key={issue.id}
                                className={`${config.bgColor} border ${config.borderColor} rounded-xl p-6 backdrop-blur-sm hover:border-opacity-50 transition-all`}
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-2 mb-2">
                                            <span className="text-xl">{config.icon}</span>
                                            <span className={`text-xs font-semibold ${config.textColor} uppercase`}>
                                                {issue.ai_analysis?.suggested_priority || issue.priority}
                                            </span>
                                            <span className="text-xs text-gray-500">•</span>
                                            <span className="text-xs text-gray-400">
                                                {issue.repositories.name} #{issue.number}
                                            </span>
                                            {issue.repositories.language && (
                                                <>
                                                    <span className="text-xs text-gray-500">•</span>
                                                    <span className="text-xs text-gray-400">
                                                        {issue.repositories.language}
                                                    </span>
                                                </>
                                            )}
                                        </div>

                                        <h3 className="text-white font-semibold text-lg mb-2">{issue.title}</h3>

                                        {issue.ai_analysis && (
                                            <div className="mb-3 p-3 bg-gray-800/50 rounded border border-gray-700/50">
                                                <p className="text-xs text-gray-400 mb-1">🤖 AI Analysis:</p>
                                                <p className="text-sm text-gray-300">{issue.ai_analysis.summary}</p>
                                            </div>
                                        )}

                                        <div className="flex flex-wrap items-center gap-3 mb-3">
                                            <div className="flex items-center space-x-1 text-xs text-gray-400">
                                                <Clock className="w-3 h-3" />
                                                <span>{getTimeAgo(issue.created_at)}</span>
                                            </div>
                                            <div className="flex items-center space-x-1 text-xs text-gray-400">
                                                <User className="w-3 h-3" />
                                                <span>{issue.author}</span>
                                            </div>
                                            {issue.labels && issue.labels.length > 0 && (
                                                <div className="flex gap-1">
                                                    {issue.labels.slice(0, 4).map((label, idx) => (
                                                        <span
                                                            key={idx}
                                                            className="px-2 py-0.5 bg-gray-700/50 text-gray-300 text-xs rounded"
                                                        >
                                                            {label}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        {issue.ai_analysis?.suggested_assignee && (
                                            <div className="mb-3 p-2 bg-blue-500/10 rounded border border-blue-500/30">
                                                <p className="text-xs text-gray-400 mb-1">🎯 Recommended Assignee:</p>
                                                <p className="text-sm text-blue-400 font-medium">
                                                    @{issue.ai_analysis.suggested_assignee.github_username}
                                                </p>
                                            </div>
                                        )}

                                        {issue.ai_analysis?.recommended_actions && issue.ai_analysis.recommended_actions.length > 0 && (
                                            <div className="mb-3">
                                                <p className="text-xs text-gray-400 mb-2">💡 Recommended Actions:</p>
                                                <div className="space-y-1">
                                                    {issue.ai_analysis.recommended_actions.map((action, idx) => (
                                                        <div key={idx} className="text-xs text-gray-300 flex items-start space-x-2">
                                                            <span>•</span>
                                                            <span>{action.reason}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    {issue.ai_analysis?.suggested_assignee && (
                                        <button className="px-3 py-1.5 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600 transition-colors">
                                            👤 Assign to {issue.ai_analysis.suggested_assignee.github_username}
                                        </button>
                                    )}
                                    <button className="px-3 py-1.5 bg-gray-700 text-white text-xs rounded-lg hover:bg-gray-600 transition-colors">
                                        🔍 Review
                                    </button>
                                    <button className="px-3 py-1.5 bg-gray-700 text-white text-xs rounded-lg hover:bg-gray-600 transition-colors">
                                        💬 Comment
                                    </button>
                                    <button className="px-3 py-1.5 bg-gray-700 text-white text-xs rounded-lg hover:bg-gray-600 transition-colors">
                                        🏷️ Label
                                    </button>
                                    <button className="px-3 py-1.5 bg-gray-700 text-white text-xs rounded-lg hover:bg-gray-600 transition-colors">
                                        🔗 GitHub
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {filteredIssues.length === 0 && (
                    <div className="text-center py-12 bg-gray-800/30 border border-gray-700 rounded-xl">
                        <AlertCircle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400 text-lg">No issues need triage</p>
                        <p className="text-gray-500 text-sm mt-2">
                            All issues are properly categorized! 🎉
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
