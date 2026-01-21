'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    Users,
    Search,
    Filter,
    TrendingUp,
    Award,
    Activity,
    Download,
} from 'lucide-react';

interface Contributor {
    id: string;
    github_username: string;
    name?: string;
    avatar_url?: string;
    skill_level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
    total_xp: number;
    level: number;
    current_streak: number;
    total_prs: number;
    primary_languages: string[];
    stats: {
        total_prs: number;
        recent_activity_count: number;
        achievement_count: number;
        is_active: boolean;
        last_activity_days: number | null;
    };
}

interface Summary {
    total_contributors: number;
    active_contributors: number;
    total_xp: number;
    total_prs: number;
    skill_distribution: {
        BEGINNER: number;
        INTERMEDIATE: number;
        ADVANCED: number;
        EXPERT: number;
    };
}

const skillLevelConfig = {
    BEGINNER: { color: 'text-green-400', bgColor: 'bg-green-500/10', label: '🌱 Beginner' },
    INTERMEDIATE: { color: 'text-blue-400', bgColor: 'bg-blue-500/10', label: '🚀 Intermediate' },
    ADVANCED: { color: 'text-purple-400', bgColor: 'bg-purple-500/10', label: '⭐ Advanced' },
    EXPERT: { color: 'text-orange-400', bgColor: 'bg-orange-500/10', label: '🏆 Expert' },
};

export default function ContributorsPage() {
    const router = useRouter();
    const [contributors, setContributors] = useState<Contributor[]>([]);
    const [summary, setSummary] = useState<Summary | null>(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [skillFilter, setSkillFilter] = useState<string>('all');

    useEffect(() => {
        fetchContributors();
    }, []);

    const fetchContributors = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/maintainer/contributors');
            if (response.ok) {
                const data = await response.json();
                setContributors(data.contributors || []);
                setSummary(data.summary || null);
            }
        } catch (error) {
            console.error('Error fetching contributors:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredContributors = contributors.filter((contributor) => {
        const matchesSearch =
            contributor.github_username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            contributor.name?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSkill = skillFilter === 'all' || contributor.skill_level === skillFilter;
        return matchesSearch && matchesSkill;
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading contributors...</p>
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
                                <Users className="w-7 h-7 text-green-400" />
                                <span>Contributors</span>
                            </h1>
                            <p className="text-gray-400 text-sm mt-1">
                                Manage and track all contributors across your repositories
                            </p>
                        </div>
                        <button className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                            <Download className="w-4 h-4" />
                            <span>Export Data</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Summary Stats */}
                {summary && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 rounded-xl p-4">
                            <p className="text-gray-400 text-sm mb-1">Total Contributors</p>
                            <p className="text-3xl font-bold text-white">{summary.total_contributors}</p>
                        </div>
                        <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/20 rounded-xl p-4">
                            <p className="text-gray-400 text-sm mb-1">Active (7 days)</p>
                            <p className="text-3xl font-bold text-white">{summary.active_contributors}</p>
                        </div>
                        <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/20 rounded-xl p-4">
                            <p className="text-gray-400 text-sm mb-1">Total XP</p>
                            <p className="text-3xl font-bold text-white">{summary.total_xp.toLocaleString()}</p>
                        </div>
                        <div className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 border border-orange-500/20 rounded-xl p-4">
                            <p className="text-gray-400 text-sm mb-1">Total PRs</p>
                            <p className="text-3xl font-bold text-white">{summary.total_prs}</p>
                        </div>
                        <div className="bg-gradient-to-br from-pink-500/10 to-pink-600/5 border border-pink-500/20 rounded-xl p-4">
                            <p className="text-gray-400 text-sm mb-1">Experts</p>
                            <p className="text-3xl font-bold text-white">{summary.skill_distribution.EXPERT}</p>
                        </div>
                    </div>
                )}

                {/* Filters */}
                <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-6 backdrop-blur-sm mb-8">
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Search */}
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by username or name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none"
                            />
                        </div>

                        {/* Skill Level Filter */}
                        <div className="flex items-center space-x-2">
                            <Filter className="w-5 h-5 text-gray-400" />
                            <select
                                value={skillFilter}
                                onChange={(e) => setSkillFilter(e.target.value)}
                                className="px-4 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white focus:border-blue-500 focus:outline-none"
                            >
                                <option value="all">All Levels</option>
                                <option value="BEGINNER">Beginner</option>
                                <option value="INTERMEDIATE">Intermediate</option>
                                <option value="ADVANCED">Advanced</option>
                                <option value="EXPERT">Expert</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Contributors Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredContributors.map((contributor) => {
                        const skillConfig = skillLevelConfig[contributor.skill_level];
                        return (
                            <div
                                key={contributor.id}
                                className="bg-gray-800/30 border border-gray-700 rounded-xl p-6 backdrop-blur-sm hover:border-gray-600 transition-all hover:scale-105 cursor-pointer"
                                onClick={() => router.push(`/maintainer/contributors/${contributor.github_username}`)}
                            >
                                <div className="flex items-center space-x-4 mb-4">
                                    {contributor.avatar_url ? (
                                        <img
                                            src={contributor.avatar_url}
                                            alt={contributor.github_username}
                                            className="w-16 h-16 rounded-full"
                                        />
                                    ) : (
                                        <div className="w-16 h-16 rounded-full bg-gray-700 flex items-center justify-center text-white font-bold text-xl">
                                            {contributor.github_username.charAt(0).toUpperCase()}
                                        </div>
                                    )}
                                    <div className="flex-1">
                                        <h3 className="text-white font-semibold">@{contributor.github_username}</h3>
                                        {contributor.name && (
                                            <p className="text-gray-400 text-sm">{contributor.name}</p>
                                        )}
                                        <div className={`inline-flex items-center mt-1 px-2 py-0.5 ${skillConfig.bgColor} rounded text-xs ${skillConfig.color}`}>
                                            {skillConfig.label}
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 mb-4">
                                    <div>
                                        <p className="text-gray-500 text-xs">Level</p>
                                        <p className="text-white font-semibold">🏆 {contributor.level}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500 text-xs">Total XP</p>
                                        <p className="text-white font-semibold">💎 {contributor.total_xp}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500 text-xs">PRs Merged</p>
                                        <p className="text-white font-semibold">{contributor.stats.total_prs}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-500 text-xs">Streak</p>
                                        <p className="text-white font-semibold">🔥 {contributor.current_streak}</p>
                                    </div>
                                </div>

                                {contributor.primary_languages && contributor.primary_languages.length > 0 && (
                                    <div className="mb-3">
                                        <p className="text-gray-500 text-xs mb-2">Languages</p>
                                        <div className="flex flex-wrap gap-1">
                                            {contributor.primary_languages.slice(0, 3).map((lang, idx) => (
                                                <span
                                                    key={idx}
                                                    className="px-2 py-0.5 bg-gray-700/50 text-gray-300 text-xs rounded"
                                                >
                                                    {lang}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <div className="flex items-center justify-between pt-3 border-t border-gray-700">
                                    <div className="flex items-center space-x-1">
                                        {contributor.stats.is_active ? (
                                            <>
                                                <Activity className="w-3 h-3 text-green-400" />
                                                <span className="text-green-400 text-xs">Active</span>
                                            </>
                                        ) : (
                                            <>
                                                <Activity className="w-3 h-3 text-gray-500" />
                                                <span className="text-gray-500 text-xs">
                                                    {contributor.stats.last_activity_days
                                                        ? `${contributor.stats.last_activity_days}d ago`
                                                        : 'Inactive'}
                                                </span>
                                            </>
                                        )}
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        <Award className="w-3 h-3 text-yellow-400" />
                                        <span className="text-yellow-400 text-xs">
                                            {contributor.stats.achievement_count} badges
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {filteredContributors.length === 0 && (
                    <div className="text-center py-12 bg-gray-800/30 border border-gray-700 rounded-xl">
                        <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400 text-lg">No contributors found</p>
                        <p className="text-gray-500 text-sm mt-2">
                            Try adjusting your search or filters
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
