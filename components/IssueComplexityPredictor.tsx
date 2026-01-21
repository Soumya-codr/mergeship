'use client'

import { useState } from 'react';
import {
    Brain, Clock, AlertTriangle, TrendingUp,
    CheckCircle, XCircle, Lightbulb, Link2
} from 'lucide-react';

interface ComplexityPrediction {
    complexity: {
        score: number;
        level: string;
        factors: any;
    };
    timeEstimate: {
        hours: number;
        range: { min: number; max: number };
        confidence: number;
    };
    blockers: string[];
    dependencies: string[];
    breakdown: string[] | null;
    similarIssues: any[];
    recommendations: string[];
}

interface Props {
    repoId: string;
    onPredict?: (prediction: ComplexityPrediction) => void;
}

export default function IssueComplexityPredictor({ repoId, onPredict }: Props) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [labels, setLabels] = useState('');
    const [prediction, setPrediction] = useState<ComplexityPrediction | null>(null);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(true);

    const analyzePrediction = async () => {
        if (!title.trim()) {
            alert('Please enter an issue title');
            return;
        }

        setLoading(true);
        try {
            const res = await fetch('/api/maintainer/issues/predict-complexity', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    repo_id: repoId,
                    issue_title: title,
                    issue_description: description,
                    labels: labels.split(',').map(l => l.trim()).filter(Boolean)
                })
            });

            const data = await res.json();
            if (data.success) {
                setPrediction(data.prediction);
                setShowForm(false);
                if (onPredict) onPredict(data.prediction);
            } else {
                alert('Failed to predict complexity');
            }
        } catch (error) {
            console.error('Prediction error:', error);
            alert('Error analyzing issue');
        } finally {
            setLoading(false);
        }
    };

    const getComplexityColor = (score: number) => {
        if (score >= 80) return 'text-red-400 bg-red-500/10';
        if (score >= 60) return 'text-orange-400 bg-orange-500/10';
        if (score >= 40) return 'text-yellow-400 bg-yellow-500/10';
        return 'text-green-400 bg-green-500/10';
    };

    const getComplexityBorder = (score: number) => {
        if (score >= 80) return 'border-red-500';
        if (score >= 60) return 'border-orange-500';
        if (score >= 40) return 'border-yellow-500';
        return 'border-green-500';
    };

    if (!showForm && prediction) {
        return (
            <div className="space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                        <Brain className="w-6 h-6 text-purple-400" />
                        Complexity Analysis
                    </h3>
                    <button
                        onClick={() => { setShowForm(true); setPrediction(null); }}
                        className="text-sm text-blue-400 hover:text-blue-300"
                    >
                        Analyze Another
                    </button>
                </div>

                {/* Complexity Score Card */}
                <div className={`glass-card p-6 border-2 ${getComplexityBorder(prediction.complexity.score)}`}>
                    <div className="flex items-start justify-between mb-4">
                        <div>
                            <div className="text-sm text-gray-400 mb-1">Complexity Score</div>
                            <div className="flex items-baseline gap-3">
                                <span className="text-5xl font-bold text-white">
                                    {prediction.complexity.score}
                                </span>
                                <span className={`text-xl font-semibold px-3 py-1 rounded ${getComplexityColor(prediction.complexity.score)}`}>
                                    {prediction.complexity.level}
                                </span>
                            </div>
                        </div>

                        {/* Circular Progress */}
                        <div className="relative w-24 h-24">
                            <svg className="w-full h-full transform -rotate-90">
                                <circle cx="48" cy="48" r="40" className="stroke-gray-700" strokeWidth="6" fill="none" />
                                <circle
                                    cx="48"
                                    cy="48"
                                    r="40"
                                    className={prediction.complexity.score >= 60 ? 'stroke-red-400' : 'stroke-green-400'}
                                    strokeWidth="6"
                                    fill="none"
                                    strokeDasharray={`${(prediction.complexity.score / 100) * 251} 251`}
                                    strokeLinecap="round"
                                />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <Brain className="w-8 h-8 text-white opacity-50" />
                            </div>
                        </div>
                    </div>

                    {/* Complexity Factors */}
                    <div className="grid grid-cols-2 gap-3 mt-4">
                        <div className="text-sm">
                            <span className="text-gray-400">Content:</span>
                            <span className="text-white ml-2">{prediction.complexity.factors.contentComplexity}</span>
                        </div>
                        <div className="text-sm">
                            <span className="text-gray-400">Scope:</span>
                            <span className="text-white ml-2">{prediction.complexity.factors.scopeSize}</span>
                        </div>
                        <div className="text-sm">
                            <span className="text-gray-400">Context:</span>
                            <span className="text-white ml-2">{prediction.complexity.factors.historicalContext}</span>
                        </div>
                        <div className="text-sm">
                            <span className="text-gray-400">Codebase:</span>
                            <span className="text-white ml-2">{prediction.complexity.factors.repoComplexity}</span>
                        </div>
                    </div>
                </div>

                {/* Time Estimate */}
                <div className="glass-card p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <Clock className="w-5 h-5 text-blue-400" />
                        <h4 className="text-lg font-bold text-white">Time Estimate</h4>
                    </div>
                    <div className="flex items-baseline gap-2 mb-2">
                        <span className="text-4xl font-bold text-white">{prediction.timeEstimate.hours}h</span>
                        <span className="text-gray-400">
                            ({prediction.timeEstimate.range.min}-{prediction.timeEstimate.range.max}h range)
                        </span>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                        <div className="flex-1 bg-gray-700 rounded-full h-2">
                            <div
                                className="bg-blue-500 h-2 rounded-full"
                                style={{ width: `${prediction.timeEstimate.confidence}%` }}
                            />
                        </div>
                        <span className="text-sm text-gray-400">{prediction.timeEstimate.confidence}% confident</span>
                    </div>
                </div>

                {/* Blockers */}
                {prediction.blockers.length > 0 && (
                    <div className="glass-card p-6 border border-red-500/30">
                        <div className="flex items-center gap-2 mb-4">
                            <AlertTriangle className="w-5 h-5 text-red-400" />
                            <h4 className="text-lg font-bold text-white">Potential Blockers</h4>
                        </div>
                        <ul className="space-y-2">
                            {prediction.blockers.map((blocker, i) => (
                                <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                                    <XCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                                    {blocker}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Dependencies */}
                {prediction.dependencies.length > 0 && (
                    <div className="glass-card p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Link2 className="w-5 h-5 text-yellow-400" />
                            <h4 className="text-lg font-bold text-white">Dependencies</h4>
                        </div>
                        <ul className="space-y-2">
                            {prediction.dependencies.map((dep, i) => (
                                <li key={i} className="text-sm text-gray-300">{dep}</li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* Suggested Breakdown */}
                {prediction.breakdown && prediction.breakdown.length > 0 && (
                    <div className="glass-card p-6 border border-purple-500/30">
                        <div className="flex items-center gap-2 mb-4">
                            <TrendingUp className="w-5 h-5 text-purple-400" />
                            <h4 className="text-lg font-bold text-white">Suggested Breakdown</h4>
                        </div>
                        <ol className="space-y-2">
                            {prediction.breakdown.map((step, i) => (
                                <li key={i} className="flex items-start gap-3 text-sm text-gray-300">
                                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-xs font-bold">
                                        {i + 1}
                                    </span>
                                    {step}
                                </li>
                            ))}
                        </ol>
                    </div>
                )}

                {/* Recommendations */}
                <div className="glass-card p-6 bg-blue-500/5">
                    <div className="flex items-center gap-2 mb-4">
                        <Lightbulb className="w-5 h-5 text-yellow-400" />
                        <h4 className="text-lg font-bold text-white">Recommendations</h4>
                    </div>
                    <ul className="space-y-2">
                        {prediction.recommendations.map((rec, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                                <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                                {rec}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Similar Issues */}
                {prediction.similarIssues.length > 0 && (
                    <div className="glass-card p-6">
                        <h4 className="text-lg font-bold text-white mb-4">Similar Past Issues</h4>
                        <div className="space-y-3">
                            {prediction.similarIssues.map((issue, i) => (
                                <div key={i} className="p-3 bg-gray-800/50 rounded-lg">
                                    <div className="text-sm font-medium text-white">{issue.title}</div>
                                    <div className="text-xs text-gray-400 mt-1">
                                        {Math.round(issue.similarity * 100)}% similar
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="glass-card p-6">
            <div className="flex items-center gap-2 mb-6">
                <Brain className="w-6 h-6 text-purple-400" />
                <h3 className="text-xl font-bold text-white">Predict Issue Complexity</h3>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Issue Title *
                    </label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter issue title..."
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Issue Description
                    </label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Enter issue description (optional)..."
                        rows={6}
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 resize-none"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Labels (comma-separated)
                    </label>
                    <input
                        type="text"
                        value={labels}
                        onChange={(e) => setLabels(e.target.value)}
                        placeholder="bug, enhancement, etc..."
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
                    />
                </div>

                <button
                    onClick={analyzePrediction}
                    disabled={loading || !title.trim()}
                    className="w-full px-6 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                            Analyzing...
                        </>
                    ) : (
                        <>
                            <Brain className="w-5 h-5" />
                            Analyze Complexity
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
