'use client';

import { useState } from 'react';
import { Github, CheckCircle2, AlertCircle, ArrowRight, Loader2 } from 'lucide-react';

interface ConnectOrganizationProps {
    onSuccess?: (orgId: string) => void;
}

export default function ConnectOrganization({ onSuccess }: ConnectOrganizationProps) {
    const [orgLogin, setOrgLogin] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleConnect = async () => {
        if (!orgLogin.trim()) {
            setError('Please enter your organization name');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const response = await fetch('/api/maintainer/organizations/connect', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ orgLogin: orgLogin.trim() }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to initiate connection');
            }

            // Redirect to GitHub App installation
            window.location.href = data.installUrl;
        } catch (err: any) {
            setError(err.message || 'Failed to connect organization');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center p-6">
            <div className="max-w-2xl w-full">
                {/* Hero Section */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 mb-6">
                        <Github className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-4xl font-bold text-white mb-4">
                        Connect Your Organization
                    </h1>
                    <p className="text-lg text-slate-400">
                        Install the MergeShip GitHub App to start managing your projects
                    </p>
                </div>

                {/* Connection Steps */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 mb-8">
                    <div className="space-y-6">
                        <StepItem
                            number={1}
                            title="Install GitHub App"
                            description="Grant MergeShip access to your organization repositories"
                            status="active"
                        />
                        <StepItem
                            number={2}
                            title="Select Repositories"
                            description="Choose which repositories you want to track"
                            status="pending"
                        />
                        <StepItem
                            number={3}
                            title="Start Managing"
                            description="Access your command center and start optimizing your workflow"
                            status="pending"
                        />
                    </div>
                </div>

                {/* Connection Form */}
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
                    <label className="block text-sm font-medium text-slate-300 mb-3">
                        Organization Name (optional)
                    </label>
                    <input
                        type="text"
                        value={orgLogin}
                        onChange={(e) => setOrgLogin(e.target.value)}
                        placeholder="your-organization"
                        className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent mb-4"
                        disabled={loading}
                    />

                    {error && (
                        <div className="flex items-center gap-2 text-red-400 text-sm mb-4 p-3 bg-red-500/10 rounded-lg">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <button
                        onClick={handleConnect}
                        disabled={loading}
                        className="w-full px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Redirecting to GitHub...
                            </>
                        ) : (
                            <>
                                Install GitHub App
                                <ArrowRight className="w-5 h-5" />
                            </>
                        )}
                    </button>

                    <p className="text-sm text-slate-400 mt-4 text-center">
                        You'll be redirected to GitHub to authorize the app
                    </p>
                </div>

                {/* Security Note */}
                <div className="mt-8 p-6 bg-blue-500/10 border border-blue-500/20 rounded-2xl">
                    <div className="flex gap-3">
                        <CheckCircle2 className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <h3 className="text-white font-semibold mb-1">Secure & Private</h3>
                            <p className="text-sm text-slate-400">
                                MergeShip follows GitHub's security best practices. You can revoke access anytime from your organization settings.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

interface StepItemProps {
    number: number;
    title: string;
    description: string;
    status: 'active' | 'completed' | 'pending';
}

function StepItem({ number, title, description, status }: StepItemProps) {
    return (
        <div className="flex gap-4">
            <div className={`
        flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-semibold
        ${status === 'completed' ? 'bg-green-500 text-white' :
                    status === 'active' ? 'bg-purple-500 text-white' :
                        'bg-white/10 text-slate-400'}
      `}>
                {status === 'completed' ? (
                    <CheckCircle2 className="w-5 h-5" />
                ) : (
                    number
                )}
            </div>
            <div className="flex-1">
                <h3 className={`font-semibold mb-1 ${status === 'pending' ? 'text-slate-400' : 'text-white'
                    }`}>
                    {title}
                </h3>
                <p className="text-sm text-slate-500">
                    {description}
                </p>
            </div>
        </div>
    );
}
