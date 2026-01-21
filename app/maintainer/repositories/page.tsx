'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, Star, GitFork, AlertCircle, Eye, Settings, RefreshCw, Activity } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Repository {
    id: string;
    repo_name: string;
    full_name: string;
    description?: string;
    stars: number;
    forks: number;
    open_issues: number;
    primary_language?: string;
    topics: string[];
    is_active: boolean;
    last_synced_at?: string;
}

export default function RepositoriesPage() {
    const router = useRouter();
    const [repositories, setRepositories] = useState<Repository[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [languageFilter, setLanguageFilter] = useState<string>('all');

    useEffect(() => {
        fetchRepositories();
    }, []);

    const fetchRepositories = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/maintainer/repositories');
            if (response.ok) {
                const data = await response.json();
                setRepositories(data.repositories || []);
            }
        } catch (error) {
            console.error('Error fetching repositories:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredRepos = repositories.filter((repo) => {
        const matchesSearch =
            repo.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            repo.description?.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesLanguage =
            languageFilter === 'all' || repo.primary_language === languageFilter;

        return matchesSearch && matchesLanguage;
    });

    const languages = Array.from(
        new Set(repositories.map((r) => r.primary_language).filter(Boolean))
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading repositories...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            {/* Header */}
            <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <h1 className="text-2xl font-bold text-white">My Repositories</h1>
                    <p className="text-gray-400 text-sm mt-1">
                        Manage and monitor all your connected repositories
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Search and Filter Bar */}
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search repositories..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <select
                        value={languageFilter}
                        onChange={(e) => setLanguageFilter(e.target.value)}
                        className="px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
                    >
                        <option value="all">All Languages</option>
                        {languages.map((lang) => (
                            <option key={lang} value={lang}>
                                {lang}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Repository Grid */}
                {filteredRepos.length === 0 ? (
                    <div className="text-center py-16">
                        <AlertCircle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-white mb-2">No repositories found</h3>
                        <p className="text-gray-400 mb-6">
                            {repositories.length === 0
                                ? 'Add your first repository to get started'
                                : 'Try adjusting your search or filters'}
                        </p>
                        {repositories.length === 0 && (
                            <button
                                onClick={() => router.push('/maintainer/onboarding')}
                                className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                            >
                                Add Repository
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredRepos.map((repo) => (
                            <div
                                key={repo.id}
                                className="bg-gray-800/30 border border-gray-700 rounded-xl p-6 hover:border-blue-500/50 transition-all cursor-pointer group"
                                onClick={() => router.push(`/maintainer/repositories/${repo.id}`)}
                            >
                                {/* Repository Header */}
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-semibold text-white group-hover:text-blue-400 transition-colors">
                                            {repo.repo_name}
                                        </h3>
                                        <p className="text-sm text-gray-400">{repo.full_name}</p>
                                    </div>
                                    <div className={`px-2 py-1 rounded text-xs ${repo.is_active
                                        ? 'bg-green-500/20 text-green-400'
                                        : 'bg-gray-500/20 text-gray-400'
                                        }`}>
                                        {repo.is_active ? 'Active' : 'Inactive'}
                                    </div>
                                </div>

                                {/* Description */}
                                {repo.description && (
                                    <p className="text-sm text-gray-400 mb-4 line-clamp-2">
                                        {repo.description}
                                    </p>
                                )}

                                {/* Stats */}
                                <div className="flex items-center space-x-4 mb-4 text-sm text-gray-400">
                                    <div className="flex items-center space-x-1">
                                        <Star className="w-4 h-4" />
                                        <span>{repo.stars}</span>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        <GitFork className="w-4 h-4" />
                                        <span>{repo.forks}</span>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        <AlertCircle className="w-4 h-4" />
                                        <span>{repo.open_issues} issues</span>
                                    </div>
                                </div>

                                {/* Language and Topics */}
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {repo.primary_language && (
                                        <span className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs rounded">
                                            {repo.primary_language}
                                        </span>
                                    )}
                                    {repo.topics.slice(0, 2).map((topic) => (
                                        <span
                                            key={topic}
                                            className="px-2 py-1 bg-gray-700/50 text-gray-300 text-xs rounded"
                                        >
                                            {topic}
                                        </span>
                                    ))}
                                </div>

                                {/* Actions */}
                                <div className="flex items-center space-x-2 pt-4 border-t border-gray-700">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            router.push(`/maintainer/repositories/${repo.id}/health`);
                                        }}
                                        className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-green-500/10 text-green-400 rounded-lg hover:bg-green-500/20 transition-colors text-sm"
                                    >
                                        <Activity className="w-4 h-4" />
                                        <span>Health</span>
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            router.push(`/maintainer/repositories/${repo.id}`);
                                        }}
                                        className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors text-sm"
                                    >
                                        <Eye className="w-4 h-4" />
                                        <span>View</span>
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            router.push(`/maintainer/repositories/${repo.id}/settings`);
                                        }}
                                        className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-gray-700/50 rounded-lg hover:bg-gray-700 transition-colors text-sm"
                                    >
                                        <Settings className="w-4 h-4" />
                                        <span>Settings</span>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
