'use client'

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import {
    LineChart, Line, AreaChart, Area, BarChart, Bar,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer, RadarChart, PolarGrid,
    PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import {
    TrendingUp, TrendingDown, Minus, AlertTriangle,
    CheckCircle, Activity, Users, GitPullRequest, Clock
} from 'lucide-react';

interface HealthData {
    score: number;
    grade: string;
    metrics: {
        issueResolution: any;
        contributors: any;
        activity: any;
        responseTime: any;
    };
    trends: any;
    recommendations: string[];
}

export default function RepositoryHealthPage() {
    const params = useParams();
    const [health, setHealth] = useState<HealthData | null>(null);
    const [loading, setLoading] = useState(true);
    const [repo, setRepo] = useState<any>(null);

    useEffect(() => {
        fetchHealthData();
    }, [params.id]);

    const fetchHealthData = async () => {
        try {
            const res = await fetch(`/api/maintainer/repository/health?repo_id=${params.id}`);
            const data = await res.json();

            if (data.success) {
                setHealth(data.health);
                setRepo(data.repository);
            }
        } catch (error) {
            console.error('Failed to fetch health data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-950 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!health) {
        return (
            <div className="min-h-screen bg-gray-950 flex items-center justify-center">
                <p className="text-gray-400">Failed to load health data</p>
            </div>
        );
    }

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'text-green-400';
        if (score >= 60) return 'text-yellow-400';
        return 'text-red-400';
    };

    const getScoreGradient = (score: number) => {
        if (score >= 80) return 'from-green-500 to-emerald-600';
        if (score >= 60) return 'from-yellow-500 to-orange-600';
        return 'from-red-500 to-pink-600';
    };

    const getTrendIcon = (trend: string) => {
        if (trend === 'up') return < TrendingUp className="w-4 h-4 text-green-400" />;
        if (trend === 'down') return <TrendingDown className="w-4 h-4 text-red-400" />;
        return <Minus className="w-4 h-4 text-gray-400" />;
    };

    const radarData = [
        { metric: 'Issues', value: health.metrics.issueResolution.score, fullMark: 30 },
        { metric: 'Contributors', value: health.metrics.contributors.score, fullMark: 25 },
        { metric: 'Activity', value: health.metrics.activity.score, fullMark: 25 },
        { metric: 'Response', value: health.metrics.responseTime.score, fullMark: 20 },
    ];

    return (
        <div className="min-h-screen bg-gray-950 p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-white mb-2">
                        Repository Health
                    </h1>
                    <p className="text-gray-400">{repo?.full_name}</p>
                </div>

                {/* Health Score Card */}
                <div className={`glass-card p-8 mb-8 bg-gradient-to-br ${getScoreGradient(health.score)} bg-opacity-10`}>
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <h2 className="text-6xl font-bold text-white">
                                    {health.score}
                                </h2>
                                <div>
                                    <div className={`text-4xl font-bold ${getScoreColor(health.score)}`}>
                                        {health.grade}
                                    </div>
                                    <div className="flex items-center gap-1 mt-1">
                                        {getTrendIcon(health.trends.score)}
                                        <span className="text-sm text-gray-400">vs last month</span>
                                    </div>
                                </div>
                            </div>
                            <p className="text-gray-300 text-lg">
                                {health.score >= 80 && 'Excellent health! Keep it up! 🎉'}
                                {health.score >= 60 && health.score < 80 && 'Good health. Room for improvement 👍'}
                                {health.score < 60 && 'Needs attention. Follow recommendations below ⚠️'}
                            </p>
                        </div>

                        {/* Circular Progress */}
                        <div className="relative w-32 h-32">
                            <svg className="w-full h-full transform -rotate-90">
                                <circle
                                    cx="64"
                                    cy="64"
                                    r="56"
                                    className="stroke-gray-700"
                                    strokeWidth="8"
                                    fill="none"
                                />
                                <circle
                                    cx="64"
                                    cy="64"
                                    r="56"
                                    className={health.score >= 80 ? 'stroke-green-400' : health.score >= 60 ? 'stroke-yellow-400' : 'stroke-red-400'}
                                    strokeWidth="8"
                                    fill="none"
                                    strokeDasharray={`${(health.score / 100) * 352} 352`}
                                    strokeLinecap="round"
                                />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <CheckCircle className="w-12 h-12 text-white opacity-50" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Metrics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Issue Resolution */}
                    <div className="glass-card p-6">
                        <div className="flex items-center justify-between mb-4">
                            <GitPullRequest className="w-8 h-8 text-blue-400" />
                            {getTrendIcon(health.trends.issueResolution)}
                        </div>
                        <h3 className="text-gray-400 text-sm mb-1">Issue Resolution</h3>
                        <div className="text-3xl font-bold text-white mb-2">
                            {health.metrics.issueResolution.resolutionRate}%
                        </div>
                        <div className="text-sm text-gray-400">
                            {health.metrics.issueResolution.closedLast30Days} closed / {health.metrics.issueResolution.openIssues} open
                        </div>
                        <div className="mt-3 w-full bg-gray-700 rounded-full h-2">
                            <div
                                className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${health.metrics.issueResolution.resolutionRate}%` }}
                            />
                        </div>
                    </div>

                    {/* Contributor Growth */}
                    <div className="glass-card p-6">
                        <div className="flex items-center justify-between mb-4">
                            <Users className="w-8 h-8 text-green-400" />
                            {getTrendIcon(health.trends.contributorGrowth)}
                        </div>
                        <h3 className="text-gray-400 text-sm mb-1">Contributors</h3>
                        <div className="text-3xl font-bold text-white mb-2">
                            {health.metrics.contributors.active}
                        </div>
                        <div className="text-sm text-gray-400">
                            +{health.metrics.contributors.newLast30Days} new this month
                        </div>
                        <div className="mt-3 w-full bg-gray-700 rounded-full h-2">
                            <div
                                className="bg-green-500 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${Math.min(100, health.metrics.contributors.growthRate)}%` }}
                            />
                        </div>
                    </div>

                    {/* Activity */}
                    <div className="glass-card p-6">
                        <div className="flex items-center justify-between mb-4">
                            <Activity className="w-8 h-8 text-purple-400" />
                        </div>
                        <h3 className="text-gray-400 text-sm mb-1">Activity</h3>
                        <div className="text-3xl font-bold text-white mb-2">
                            {health.metrics.activity.averagePerDay}
                        </div>
                        <div className="text-sm text-gray-400">
                            events/day ({health.metrics.activity.eventsLast30Days} total)
                        </div>
                        <div className="mt-3 w-full bg-gray-700 rounded-full h-2">
                            <div
                                className="bg-purple-500 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${Math.min(100, health.metrics.activity.averagePerDay * 10)}%` }}
                            />
                        </div>
                    </div>

                    {/* Response Time */}
                    <div className="glass-card p-6">
                        <div className="flex items-center justify-between mb-4">
                            <Clock className="w-8 h-8 text-yellow-400" />
                        </div>
                        <h3 className="text-gray-400 text-sm mb-1">Response Time</h3>
                        <div className="text-3xl font-bold text-white mb-2">
                            {health.metrics.responseTime.averageHours}h
                        </div>
                        <div className="text-sm text-gray-400">
                            average response time
                        </div>
                        <div className="mt-3 w-full bg-gray-700 rounded-full h-2">
                            <div
                                className="bg-yellow-500 h-2 rounded-full transition-all duration-500"
                                style={{ width: `${Math.max(0, 100 - health.metrics.responseTime.averageHours)}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Radar Chart */}
                    <div className="glass-card p-6">
                        <h3 className="text-xl font-bold text-white mb-4">Health Breakdown</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <RadarChart data={radarData}>
                                <PolarGrid stroke="#374151" />
                                <PolarAngleAxis dataKey="metric" tick={{ fill: '#9CA3AF' }} />
                                <PolarRadiusAxis tick={{ fill: '#9CA3AF' }} />
                                <Radar
                                    name="Score"
                                    dataKey="value"
                                    stroke="#3B82F6"
                                    fill="#3B82F6"
                                    fillOpacity={0.6}
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Recommendations */}
                    <div className="glass-card p-6">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-yellow-400" />
                            Recommendations
                        </h3>
                        <div className="space-y-3">
                            {health.recommendations.map((rec, index) => (
                                <div key={index} className="flex items-start gap-3 p-3 bg-gray-800 bg-opacity-50 rounded-lg">
                                    <div className="w-6 h-6 rounded-full bg-blue-500 flex-shrink-0 flex items-center justify-center text-white text-sm font-bold">
                                        {index + 1}
                                    </div>
                                    <p className="text-gray-300 text-sm">{rec}</p>
                                </div>
                            ))}
                            {health.recommendations.length === 0 && (
                                <p className="text-gray-400 text-center py-8">
                                    No recommendations - you're doing great! 🎉
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
