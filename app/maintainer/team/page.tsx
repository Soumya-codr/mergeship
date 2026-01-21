'use client';

import { useState, useEffect } from 'react';
import { Users, TrendingUp, Award, Activity } from 'lucide-react';
import TeamWorkload from '@/components/maintainer/TeamWorkload';

export default function TeamPage() {
    const [teamData, setTeamData] = useState<any[]>([]);
    const [suggestions, setSuggestions] = useState<any[]>([]);
    const [summary, setSummary] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTeamData();
    }, []);

    const fetchTeamData = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/maintainer/team/workload');
            if (response.ok) {
                const data = await response.json();
                setTeamData(data.team || []);
                setSuggestions(data.suggestions || []);
                setSummary(data.summary || null);
            }
        } catch (error) {
            console.error('Error fetching team data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                    <p className="text-gray-400">Loading team data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
            {/* Header */}
            <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div>
                        <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
                            <Users className="w-7 h-7 text-blue-400" />
                            <span>Team Management</span>
                        </h1>
                        <p className="text-gray-400 text-sm mt-1">
                            Monitor workload, performance, and team availability
                        </p>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Summary Cards */}
                {summary && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 rounded-xl p-6">
                            <div className="flex items-center space-x-3 mb-2">
                                <Users className="w-5 h-5 text-blue-400" />
                                <span className="text-gray-400 text-sm">Total Members</span>
                            </div>
                            <p className="text-3xl font-bold text-white">{summary.total_members}</p>
                        </div>

                        <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/20 rounded-xl p-6">
                            <div className="flex items-center space-x-3 mb-2">
                                <Activity className="w-5 h-5 text-green-400" />
                                <span className="text-gray-400 text-sm">Available</span>
                            </div>
                            <p className="text-3xl font-bold text-white">{summary.available}</p>
                        </div>

                        <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border border-yellow-500/20 rounded-xl p-6">
                            <div className="flex items-center space-x-3 mb-2">
                                <TrendingUp className="w-5 h-5 text-yellow-400" />
                                <span className="text-gray-400 text-sm">Busy</span>
                            </div>
                            <p className="text-3xl font-bold text-white">{summary.busy}</p>
                        </div>

                        <div className="bg-gradient-to-br from-red-500/10 to-red-600/5 border border-red-500/20 rounded-xl p-6">
                            <div className="flex items-center space-x-3 mb-2">
                                <Award className="w-5 h-5 text-red-400" />
                                <span className="text-gray-400 text-sm">Overloaded</span>
                            </div>
                            <p className="text-3xl font-bold text-white">{summary.overloaded}</p>
                        </div>
                    </div>
                )}

                {/* Team Workload Component */}
                <TeamWorkload team={teamData} suggestions={suggestions} />
            </div>
        </div>
    );
}
