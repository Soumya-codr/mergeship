'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Folder,
  Users,
  AlertCircle,
  GitPullRequest,
  TrendingUp,
  Star,
  GitFork,
  Activity,
  Settings,
  Plus,
} from 'lucide-react';

interface DashboardStats {
  total_repos: number;
  active_contributors: number;
  open_issues: number;
  pending_prs: number;
  pending_applications: number;
}

interface RecentActivity {
  id: string;
  type: string;
  message: string;
  timestamp: string;
  repository?: {
    name: string;
    full_name: string;
  };
}

export default function MaintainerDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activities, setActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch stats
      const statsResponse = await fetch('/api/maintainer/dashboard/stats');
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        setStats(statsData.stats);
      }

      // Fetch activity
      const activityResponse = await fetch('/api/maintainer/dashboard/activity');
      if (activityResponse.ok) {
        const activityData = await activityResponse.json();
        setActivities(activityData.activities);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading dashboard...</p>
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
              <h1 className="text-2xl font-bold text-white">Maintainer Dashboard</h1>
              <p className="text-gray-400 text-sm mt-1">Manage your repositories and community</p>
            </div>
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

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Repositories */}
          <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-500/20 rounded-lg">
                <Folder className="w-6 h-6 text-blue-400" />
              </div>
              <span className="text-3xl font-bold text-white">{stats?.total_repos || 0}</span>
            </div>
            <h3 className="text-gray-400 text-sm font-medium">Total Repositories</h3>
          </div>

          {/* Active Contributors */}
          <div className="bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/20 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-500/20 rounded-lg">
                <Users className="w-6 h-6 text-green-400" />
              </div>
              <span className="text-3xl font-bold text-white">{stats?.active_contributors || 0}</span>
            </div>
            <h3 className="text-gray-400 text-sm font-medium">Active Contributors</h3>
          </div>

          {/* Open Issues */}
          <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border border-yellow-500/20 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-500/20 rounded-lg">
                <AlertCircle className="w-6 h-6 text-yellow-400" />
              </div>
              <span className="text-3xl font-bold text-white">{stats?.open_issues || 0}</span>
            </div>
            <h3 className="text-gray-400 text-sm font-medium">Open Issues</h3>
          </div>

          {/* Pending Applications */}
          <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/20 rounded-xl p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-500/20 rounded-lg">
                <GitPullRequest className="w-6 h-6 text-purple-400" />
              </div>
              <span className="text-3xl font-bold text-white">{stats?.pending_applications || 0}</span>
            </div>
            <h3 className="text-gray-400 text-sm font-medium">Pending Applications</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white flex items-center space-x-2">
                  <Activity className="w-5 h-5 text-blue-400" />
                  <span>Recent Activity</span>
                </h2>
              </div>

              <div className="space-y-4">
                {activities.length === 0 ? (
                  <div className="text-center py-12">
                    <Activity className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-400">No recent activity</p>
                    <p className="text-gray-500 text-sm mt-2">
                      Activity will appear here as contributors interact with your repositories
                    </p>
                  </div>
                ) : (
                  activities.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-start space-x-4 p-4 bg-gray-800/50 rounded-lg border border-gray-700/50 hover:border-gray-600 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="text-white text-sm">{activity.message}</p>
                        {activity.repository && (
                          <p className="text-gray-400 text-xs mt-1">
                            in {activity.repository.full_name}
                          </p>
                        )}
                        <p className="text-gray-500 text-xs mt-2">
                          {new Date(activity.timestamp).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            {/* Quick Actions Card */}
            <div className="bg-gray-800/30 border border-gray-700 rounded-xl p-6 backdrop-blur-sm">
              <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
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

            {/* Help Card */}
            <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-xl p-6 backdrop-blur-sm">
              <h3 className="text-white font-semibold mb-2">Need Help?</h3>
              <p className="text-gray-400 text-sm mb-4">
                Check out our documentation to learn how to make the most of MergeShip
              </p>
              <button className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm">
                View Documentation
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}