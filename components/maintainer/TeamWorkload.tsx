import React from 'react';
import { Users, Activity, Award, TrendingUp } from 'lucide-react';

interface TeamMember {
    id: string;
    github_username: string;
    name?: string;
    avatar_url?: string;
    workload: {
        active_issues: number;
        workload_score: number;
        workload_level: 'light' | 'medium' | 'high' | 'overloaded';
        critical_issues: number;
        high_priority: number;
    };
    performance: {
        resolved_30_days: number;
        reviewed_prs: number;
        avg_response_time: string;
        quality_score: number;
    };
    availability: {
        status: 'available' | 'busy' | 'away';
        last_active_minutes: number | null;
    };
}

interface TeamWorkloadProps {
    team: TeamMember[];
    suggestions?: Array<{
        from: string;
        to: string;
        issue_count: number;
        reason: string;
    }>;
}

const workloadConfig = {
    light: {
        label: 'Light',
        color: 'text-green-400',
        bgColor: 'bg-green-500/10',
        borderColor: 'border-green-500/30',
        icon: '🟢',
    },
    medium: {
        label: 'Medium',
        color: 'text-blue-400',
        bgColor: 'bg-blue-500/10',
        borderColor: 'border-blue-500/30',
        icon: '🔵',
    },
    high: {
        label: 'High',
        color: 'text-yellow-400',
        bgColor: 'bg-yellow-500/10',
        borderColor: 'border-yellow-500/30',
        icon: '🟡',
    },
    overloaded: {
        label: 'Overloaded',
        color: 'text-red-400',
        bgColor: 'bg-red-500/10',
        borderColor: 'border-red-500/30',
        icon: '🔴',
    },
};

const statusConfig = {
    available: { label: 'Available', color: 'text-green-400', icon: '🟢' },
    busy: { label: 'Busy', color: 'text-yellow-400', icon: '🟡' },
    away: { label: 'Away', color: 'text-gray-400', icon: '⚪' },
};

export default function TeamWorkload({ team, suggestions }: TeamWorkloadProps) {
    return (
        <div className="space-y-6">
            {/* Team Overview */}
            <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-6 backdrop-blur-sm">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-white flex items-center space-x-2">
                        <Users className="w-5 h-5 text-blue-400" />
                        <span>Team Workload</span>
                    </h2>
                    <span className="text-sm text-gray-400">{team.length} team members</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {team.map((member) => {
                        const workload = workloadConfig[member.workload.workload_level];
                        const status = statusConfig[member.availability.status];

                        return (
                            <div
                                key={member.id}
                                className={`${workload.bgColor} border ${workload.borderColor} rounded-lg p-4 transition-all hover:scale-105`}
                            >
                                <div className="flex items-center space-x-3 mb-3">
                                    <div className="relative">
                                        {member.avatar_url ? (
                                            <img
                                                src={member.avatar_url}
                                                alt={member.github_username}
                                                className="w-12 h-12 rounded-full"
                                            />
                                        ) : (
                                            <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-white font-semibold">
                                                {member.github_username.charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                        <span className="absolute -bottom-1 -right-1 text-xs">
                                            {status.icon}
                                        </span>
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-white font-medium">
                                            @{member.github_username}
                                        </h3>
                                        <p className={`text-xs ${status.color}`}>{status.label}</p>
                                    </div>
                                </div>

                                <div className="space-y-2 mb-3">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-400">Active Issues</span>
                                        <span className="text-white font-semibold">
                                            {member.workload.active_issues}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-gray-400">Workload Score</span>
                                        <span className={`font-semibold ${workload.color}`}>
                                            {member.workload.workload_score}
                                        </span>
                                    </div>
                                    {member.workload.critical_issues > 0 && (
                                        <div className="flex items-center justify-between text-sm">
                                            <span className="text-red-400">Critical</span>
                                            <span className="text-red-400 font-semibold">
                                                {member.workload.critical_issues}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                <div className="pt-3 border-t border-gray-700/50">
                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                        <div>
                                            <p className="text-gray-500">Resolved (30d)</p>
                                            <p className="text-white font-semibold">
                                                {member.performance.resolved_30_days}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-gray-500">Quality</p>
                                            <p className="text-white font-semibold">
                                                {member.performance.quality_score}/10
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className={`mt-3 px-3 py-2 ${workload.bgColor} rounded text-center`}>
                                    <span className={`text-xs font-semibold ${workload.color}`}>
                                        {workload.icon} {workload.label} Workload
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Workload Balancing Suggestions */}
            {suggestions && suggestions.length > 0 && (
                <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-xl p-6 backdrop-blur-sm">
                    <h3 className="text-white font-semibold mb-4 flex items-center space-x-2">
                        <TrendingUp className="w-5 h-5 text-orange-400" />
                        <span>Workload Balancing Suggestions</span>
                    </h3>

                    <div className="space-y-3">
                        {suggestions.map((suggestion, idx) => (
                            <div
                                key={idx}
                                className="bg-gray-800/50 border border-gray-700 rounded-lg p-4"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center space-x-2">
                                        <span className="text-red-400 font-semibold">
                                            @{suggestion.from}
                                        </span>
                                        <span className="text-gray-500">→</span>
                                        <span className="text-green-400 font-semibold">
                                            @{suggestion.to}
                                        </span>
                                    </div>
                                    <span className="px-2 py-1 bg-blue-500/20 text-blue-400 text-xs rounded">
                                        {suggestion.issue_count} issues
                                    </span>
                                </div>
                                <p className="text-gray-400 text-sm">{suggestion.reason}</p>
                                <div className="flex gap-2 mt-3">
                                    <button className="px-3 py-1.5 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600 transition-colors">
                                        ⚡ Auto-Rebalance
                                    </button>
                                    <button className="px-3 py-1.5 bg-gray-700 text-white text-xs rounded-lg hover:bg-gray-600 transition-colors">
                                        ✏️ Manual Override
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
