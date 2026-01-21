'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Folder,
  Users,
  AlertCircle,
  GitPullRequest,
  TrendingUp,
  Activity,
  Settings,
  Plus,
  Building2,
  ChevronDown,
  LogOut,
} from 'lucide-react';
import StatsCard from '@/components/maintainer/StatsCard';
import PriorityQueue from '@/components/maintainer/PriorityQueue';
import TeamWorkload from '@/components/maintainer/TeamWorkload';
import { supabase } from '@/lib/supabase';

interface Organization {
  id: string;
  login: string;
  name: string;
  avatar_url: string;
  stats: {
    total_repos: number;
    active_repos: number;
    total_stars: number;
    open_issues: number;
    open_prs: number;
    contributors: number;
  };
}

interface DashboardStats {
  total_repos: number;
  active_contributors: number;
  open_issues: number;
  pending_prs: number;
  critical_issues: number;
  high_priority_issues: number;
}

export default function MaintainerDashboard() {
  const router = useRouter();
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [priorityIssues, setPriorityIssues] = useState<any[]>([]);
  const [teamWorkload, setTeamWorkload] = useState<any[]>([]);
  const [workloadSuggestions, setWorkloadSuggestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [orgDropdownOpen, setOrgDropdownOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedOrg]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch organizations
      const orgsResponse = await fetch('/api/maintainer/organizations');
      if (orgsResponse.ok) {
        const orgsData = await orgsResponse.json();
        setOrganizations(orgsData.organizations || []);
        if (!selectedOrg && orgsData.organizations?.length > 0) {
          setSelectedOrg(orgsData.organizations[0]);
        }
      }

      // Fetch stats
      const statsResponse = await fetch('/api/maintainer/dashboard/stats');
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData.stats);
      }

      // Fetch priority issues
      const triageResponse = await fetch('/api/maintainer/issues/triage');
      if (triageResponse.ok) {
        const triageData = await triageResponse.json();
        setPriorityIssues(triageData.issues || []);
      }

      // Fetch team workload
      const workloadResponse = await fetch('/api/maintainer/team/workload');
      if (workloadResponse.ok) {
        const workloadData = await workloadResponse.json();
        setTeamWorkload(workloadData.team || []);
        setWorkloadSuggestions(workloadData.suggestions || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      // Sign out from Supabase
      await supabase.auth.signOut();

      // Clear all localStorage
      localStorage.clear();

      // Clear all sessionStorage
      sessionStorage.clear();

      // Clear specific Supabase auth keys from storage
      const keysToRemove = [
        'supabase.auth.token',
        'sb-access-token',
        'sb-refresh-token',
      ];
      keysToRemove.forEach(key => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      });

      // Redirect to home page
      router.push('/');

      // Force reload to clear any cached data
      window.location.href = '/';
    } catch (error) {
      console.error('Error during logout:', error);
      // Still redirect even if error
      window.location.href = '/';
    }
  };

  const handleAssignIssue = async (issueId: string, assignee: string) => {
    console.log(`Assigning issue ${issueId} to ${assignee}`);
    // TODO: Implement assignment API call
  };

  const handleViewDetails = (issueId: string) => {
    router.push(`/maintainer/issues/${issueId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading command center...</p>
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
            <div className="flex items-center space-x-4">
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center space-x-2">
                  <span>🎛️</span>
                  <span>Command Center</span>
                </h1>
                <p className="text-gray-400 text-sm mt-1">
                  Manage your repositories and community
                </p>
              </div>

              {/* Organization Selector */}
              {organizations.length > 0 && (
                <div className="relative">
                  <button
                    onClick={() => setOrgDropdownOpen(!orgDropdownOpen)}
                    className="flex items-center space-x-2 px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg hover:border-gray-600 transition-colors"
                  >
                    {selectedOrg?.avatar_url && (
                      <img
                        src={selectedOrg.avatar_url}
                        alt={selectedOrg.login}
                        className="w-5 h-5 rounded"
                      />
                    )}
                    <span className="text-white text-sm">
                      {selectedOrg?.login || 'Select Organization'}
                    </span>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  </button>

                  {orgDropdownOpen && (
                    <div className="absolute top-full mt-2 w-64 bg-gray-800 border border-gray-700 rounded-lg shadow-xl overflow-hidden">
                      {organizations.map((org) => (
                        <button
                          key={org.id}
                          onClick={() => {
                            setSelectedOrg(org);
                            setOrgDropdownOpen(false);
                          }}
                          className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-gray-700 transition-colors text-left"
                        >
                          {org.avatar_url && (
                            <img
                              src={org.avatar_url}
                              alt={org.login}
                              className="w-8 h-8 rounded"
                            />
                          )}
                          <div className="flex-1">
                            <p className="text-white font-medium">{org.login}</p>
                            <p className="text-gray-400 text-xs">
                              {org.stats.active_repos} repos •{' '}
                              {org.stats.open_issues} issues
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center space-x-3">
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/20 hover:border-red-500/50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>

              <button
                onClick={() => router.push('/maintainer/onboarding')}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Repository</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Repositories"
            value={stats?.total_repos || 0}
            icon={Folder}
            color="blue"
            trend={{ value: '+12%', isPositive: true }}
            onClick={() => router.push('/maintainer/repositories')}
          />

          <StatsCard
            title="Active Contributors"
            value={stats?.active_contributors || 0}
            icon={Users}
            color="green"
            trend={{ value: '+23%', isPositive: true }}
            onClick={() => router.push('/maintainer/contributors')}
          />

          <StatsCard
            title="Open Issues"
            value={stats?.open_issues || 0}
            icon={AlertCircle}
            color="yellow"
            onClick={() => router.push('/maintainer/issues')}
          />

          <StatsCard
            title="Pending PRs"
            value={stats?.pending_prs || 0}
            icon={GitPullRequest}
            color="purple"
            onClick={() => router.push('/maintainer/pull-requests')}
          />
        </div>

        {/* Critical Alerts */}
        {(stats?.critical_issues || 0) > 0 && (
          <div className="mb-8 bg-gradient-to-br from-red-500/10 to-orange-500/10 border border-red-500/30 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-red-500/20 rounded-lg">
                <AlertCircle className="w-6 h-6 text-red-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-white font-semibold text-lg">
                  🚨 {stats?.critical_issues} Critical Issues Need Immediate
                  Attention
                </h3>
                <p className="text-gray-400 text-sm mt-1">
                  Security vulnerabilities and critical bugs detected
                </p>
              </div>
              <button
                onClick={() => router.push('/maintainer/issues/triage')}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Triage Now
              </button>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Priority Queue - Takes 2 columns */}
          <div className="lg:col-span-2">
            <PriorityQueue
              issues={priorityIssues}
              onAssign={handleAssignIssue}
              onViewDetails={handleViewDetails}
            />
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-6 backdrop-blur-sm">
              <h2 className="text-xl font-semibold text-white mb-4">
                ⚡ Quick Actions
              </h2>
              <div className="space-y-3">
                <button
                  onClick={() => router.push('/maintainer/repositories')}
                  className="w-full flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700 hover:border-blue-500 hover:bg-blue-500/10 transition-all text-left group"
                >
                  <div className="flex items-center space-x-3">
                    <Folder className="w-5 h-5 text-gray-400 group-hover:text-blue-400" />
                    <span className="text-white">Manage Repositories</span>
                  </div>
                </button>

                <button
                  onClick={() => router.push('/maintainer/contributors')}
                  className="w-full flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700 hover:border-green-500 hover:bg-green-500/10 transition-all text-left group"
                >
                  <div className="flex items-center space-x-3">
                    <Users className="w-5 h-5 text-gray-400 group-hover:text-green-400" />
                    <span className="text-white">View Contributors</span>
                  </div>
                </button>

                <button
                  onClick={() => router.push('/maintainer/issues/triage')}
                  className="w-full flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700 hover:border-yellow-500 hover:bg-yellow-500/10 transition-all text-left group"
                >
                  <div className="flex items-center space-x-3">
                    <AlertCircle className="w-5 h-5 text-gray-400 group-hover:text-yellow-400" />
                    <span className="text-white">Triage Issues</span>
                  </div>
                </button>

                <button
                  onClick={() => router.push('/maintainer/analytics')}
                  className="w-full flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700 hover:border-purple-500 hover:bg-purple-500/10 transition-all text-left group"
                >
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="w-5 h-5 text-gray-400 group-hover:text-purple-400" />
                    <span className="text-white">Analytics</span>
                  </div>
                </button>

                <button
                  onClick={() => router.push('/maintainer/settings')}
                  className="w-full flex items-center justify-between p-3 bg-gray-800/50 rounded-lg border border-gray-700 hover:border-gray-500 hover:bg-gray-500/10 transition-all text-left group"
                >
                  <div className="flex items-center space-x-3">
                    <Settings className="w-5 h-5 text-gray-400 group-hover:text-gray-300" />
                    <span className="text-white">Settings</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Organization Stats */}
            {selectedOrg && (
              <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-xl p-6 backdrop-blur-sm">
                <div className="flex items-center space-x-3 mb-4">
                  {selectedOrg.avatar_url && (
                    <img
                      src={selectedOrg.avatar_url}
                      alt={selectedOrg.login}
                      className="w-10 h-10 rounded"
                    />
                  )}
                  <div>
                    <h3 className="text-white font-semibold">
                      {selectedOrg.name || selectedOrg.login}
                    </h3>
                    <p className="text-gray-400 text-xs">@{selectedOrg.login}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Repositories</span>
                    <span className="text-white font-semibold">
                      {selectedOrg.stats.active_repos}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Total Stars</span>
                    <span className="text-white font-semibold">
                      ⭐ {selectedOrg.stats.total_stars}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Contributors</span>
                    <span className="text-white font-semibold">
                      {selectedOrg.stats.contributors}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Team Workload Section */}
        <TeamWorkload team={teamWorkload} suggestions={workloadSuggestions} />
      </div>
    </div>
  );
}