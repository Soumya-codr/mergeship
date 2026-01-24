'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ConnectOrganization from '@/components/maintainer/ConnectOrganization';
import { CheckCircle2, Loader2, AlertCircle } from 'lucide-react';

export default function MaintainerOnboarding() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'connect'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const success = searchParams.get('success');
    const error = searchParams.get('error');
    const orgId = searchParams.get('org');

    if (success === 'connected' && orgId) {
      setStatus('success');
      setMessage('Organization connected successfully!');

      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        router.push(`/maintainer/dashboard?org=${orgId}`);
      }, 2000);
    } else if (error) {
      setStatus('error');
      setMessage(getErrorMessage(error));
    } else {
      // No error or success, ready to connect
      setStatus('connect');
    }
  }, [searchParams, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center p-6">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500/20 mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">{message}</h2>
          <p className="text-slate-400 mb-6">Redirecting to your dashboard...</p>
          <Loader2 className="w-6 h-6 animate-spin text-purple-400 mx-auto" />
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-500/20 mb-6">
            <AlertCircle className="w-10 h-10 text-red-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Connection Failed</h2>
          <p className="text-slate-400 mb-6">{message}</p>
          <button
            onClick={() => setStatus('connect')}
            className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-purple-500/50 transition-all"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return <ConnectOrganization />;
}

function getErrorMessage(error: string): string {
  const errorMessages: Record<string, string> = {
    'missing_installation_id': 'Installation ID is missing. Please try again.',
    'installation_failed': 'Failed to complete installation. Please check your permissions and try again.',
    'unauthorized': 'You need to be logged in to connect an organization.',
    'invalid_state': 'Invalid or expired installation link. Please start a new installation.',
    'state_expired': 'Installation link expired. Please start a new installation.',
  };

  return errorMessages[error] || 'An unexpected error occurred. Please try again.';
}

