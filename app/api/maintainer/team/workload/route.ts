import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

export async function GET(request: NextRequest) {
    try {
        const supabase = createServerClient();

        // Get current user
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Fetch all maintainers with their assigned issues
        const { data: maintainers, error: maintainersError } = await supabase
            .from('users')
            .select(`
        *,
        issues!assigned_to (
          id,
          title,
          state,
          priority,
          difficulty,
          created_at,
          repo_id
        )
      `)
            .in('role', ['maintainer', 'both'])
            .order('github_username');

        if (maintainersError) {
            console.error('Error fetching maintainers:', maintainersError);
            return NextResponse.json(
                { error: 'Failed to fetch team workload' },
                { status: 500 }
            );
        }

        // Analyze workload for each maintainer
        const teamWorkload = await Promise.all(
            maintainers.map(async (maintainer) => {
                const assignedIssues = maintainer.issues || [];
                const activeIssues = assignedIssues.filter((i: any) => i.state === 'open');

                // Calculate workload score
                const workloadScore = activeIssues.reduce((score: number, issue: any) => {
                    let points = 1;

                    // Add points based on priority
                    if (issue.priority === 'CRITICAL') points += 3;
                    else if (issue.priority === 'HIGH') points += 2;
                    else if (issue.priority === 'MEDIUM') points += 1;

                    // Add points based on difficulty
                    if (issue.difficulty === 'EXPERT') points += 2;
                    else if (issue.difficulty === 'HARD') points += 1.5;
                    else if (issue.difficulty === 'MEDIUM') points += 1;

                    return score + points;
                }, 0);

                // Determine workload level
                let workloadLevel: 'light' | 'medium' | 'high' | 'overloaded';
                if (workloadScore >= 20) workloadLevel = 'overloaded';
                else if (workloadScore >= 12) workloadLevel = 'high';
                else if (workloadScore >= 6) workloadLevel = 'medium';
                else workloadLevel = 'light';

                // Get recent activity
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

                // Count resolved issues in last 30 days
                const { count: resolvedCount } = await supabase
                    .from('issues')
                    .select('*', { count: 'exact', head: true })
                    .eq('assigned_to', maintainer.id)
                    .eq('state', 'closed')
                    .gte('closed_at', thirtyDaysAgo.toISOString());

                // Count reviewed PRs
                const { count: reviewedPRs } = await supabase
                    .from('pull_requests')
                    .select('*', { count: 'exact', head: true })
                    .contains('metadata', { reviewed_by: [maintainer.github_id] });

                // Determine availability status
                const lastActiveMinutes = maintainer.last_active_at
                    ? Math.floor((Date.now() - new Date(maintainer.last_active_at).getTime()) / (1000 * 60))
                    : null;

                let status: 'available' | 'busy' | 'away';
                if (!lastActiveMinutes || lastActiveMinutes > 120) status = 'away';
                else if (workloadScore >= 15) status = 'busy';
                else status = 'available';

                return {
                    ...maintainer,
                    workload: {
                        active_issues: activeIssues.length,
                        workload_score: Math.round(workloadScore),
                        workload_level: workloadLevel,
                        critical_issues: activeIssues.filter((i: any) => i.priority === 'CRITICAL').length,
                        high_priority: activeIssues.filter((i: any) => i.priority === 'HIGH').length,
                    },
                    performance: {
                        resolved_30_days: resolvedCount || 0,
                        reviewed_prs: reviewedPRs || 0,
                        avg_response_time: '2.3h', // TODO: Calculate from actual data
                        quality_score: 8.5, // TODO: Calculate from PR reviews
                    },
                    availability: {
                        status,
                        last_active_minutes: lastActiveMinutes,
                    },
                };
            })
        );

        // Sort by workload score (highest first for rebalancing suggestions)
        teamWorkload.sort((a, b) => b.workload.workload_score - a.workload.workload_score);

        // Generate workload balancing suggestions
        const suggestions = [];
        const overloaded = teamWorkload.filter(m => m.workload.workload_level === 'overloaded');
        const available = teamWorkload.filter(m => m.workload.workload_level === 'light' && m.availability.status === 'available');

        for (const member of overloaded) {
            if (available.length > 0) {
                suggestions.push({
                    from: member.github_username,
                    to: available[0].github_username,
                    issue_count: Math.ceil(member.workload.active_issues * 0.3),
                    reason: `${member.github_username} is overloaded with ${member.workload.active_issues} issues`,
                });
            }
        }

        return NextResponse.json({
            success: true,
            team: teamWorkload,
            summary: {
                total_members: teamWorkload.length,
                available: teamWorkload.filter(m => m.availability.status === 'available').length,
                busy: teamWorkload.filter(m => m.availability.status === 'busy').length,
                away: teamWorkload.filter(m => m.availability.status === 'away').length,
                overloaded: overloaded.length,
            },
            suggestions,
        });
    } catch (error) {
        console.error('Error in team workload API:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
