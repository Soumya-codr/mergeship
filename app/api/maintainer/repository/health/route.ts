import { createServerClient } from '@/lib/supabase-server';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
    try {
        const supabase = createServerClient();

        // Get authenticated user
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get maintainer profile
        const { data: maintainer } = await supabase
            .from('maintainers')
            .select('id')
            .eq('user_id', user.id)
            .single();

        if (!maintainer) {
            return NextResponse.json({ error: 'Maintainer profile not found' }, { status: 404 });
        }

        // Get repository ID from query params
        const { searchParams } = new URL(req.url);
        const repoId = searchParams.get('repo_id');

        if (!repoId) {
            return NextResponse.json({ error: 'Repository ID required' }, { status: 400 });
        }

        // Get repository details
        const { data: repo, error: repoError } = await supabase
            .from('repositories')
            .select('*')
            .eq('id', repoId)
            .eq('maintainer_id', maintainer.id)
            .single();

        if (repoError || !repo) {
            return NextResponse.json({ error: 'Repository not found' }, { status: 404 });
        }

        // Calculate health metrics
        const healthMetrics = await calculateRepositoryHealth(supabase, repo);

        return NextResponse.json({
            success: true,
            repository: repo,
            health: healthMetrics
        });

    } catch (error: any) {
        console.error('Error fetching repository health:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch repository health' },
            { status: 500 }
        );
    }
}

async function calculateRepositoryHealth(supabase: any, repo: any) {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Get issue metrics
    const { data: issues } = await supabase
        .from('issues')
        .select('*')
        .eq('repo_id', repo.id);

    const openIssues = issues?.filter((i: any) => i.status === 'open') || [];
    const closedIssuesLast30Days = issues?.filter((i: any) =>
        i.status === 'closed' && new Date(i.updated_at) > thirtyDaysAgo
    ) || [];

    // Get contributor metrics
    const { data: applications } = await supabase
        .from('contributor_applications')
        .select('*')
        .eq('repo_id', repo.id);

    const activeContributors = applications?.filter((a: any) =>
        a.status === 'approved' && new Date(a.updated_at) > thirtyDaysAgo
    ) || [];

    const newContributorsLast30Days = applications?.filter((a: any) =>
        new Date(a.created_at) > thirtyDaysAgo
    ) || [];

    // Get activity metrics
    const { data: activity } = await supabase
        .from('repository_activity')
        .select('*')
        .eq('repo_id', repo.id)
        .gte('created_at', thirtyDaysAgo.toISOString());

    // Calculate scores
    const metrics = {
        // Issue Resolution Score (0-30 points)
        issueResolutionRate: calculateIssueResolutionScore(openIssues.length, closedIssuesLast30Days.length),

        // Contributor Growth Score (0-25 points)
        contributorGrowth: calculateContributorGrowthScore(newContributorsLast30Days.length, activeContributors.length),

        // Activity Score (0-25 points)
        activityScore: calculateActivityScore(activity?.length || 0),

        // Response Time Score (0-20 points)
        responseTimeScore: calculateResponseTimeScore(repo, issues),
    };

    const totalScore = Math.min(100, Math.round(
        metrics.issueResolutionRate +
        metrics.contributorGrowth +
        metrics.activityScore +
        metrics.responseTimeScore
    ));

    return {
        score: totalScore,
        grade: getHealthGrade(totalScore),
        metrics: {
            issueResolution: {
                score: metrics.issueResolutionRate,
                openIssues: openIssues.length,
                closedLast30Days: closedIssuesLast30Days.length,
                resolutionRate: openIssues.length > 0
                    ? Math.round((closedIssuesLast30Days.length / openIssues.length) * 100)
                    : 100
            },
            contributors: {
                score: metrics.contributorGrowth,
                active: activeContributors.length,
                newLast30Days: newContributorsLast30Days.length,
                growthRate: activeContributors.length > 0
                    ? Math.round((newContributorsLast30Days.length / activeContributors.length) * 100)
                    : 0
            },
            activity: {
                score: metrics.activityScore,
                eventsLast30Days: activity?.length || 0,
                averagePerDay: Math.round((activity?.length || 0) / 30)
            },
            responseTime: {
                score: metrics.responseTimeScore,
                averageHours: calculateAverageResponseTime(issues || [])
            }
        },
        trends: {
            score: getTrendDirection(repo, totalScore),
            issueResolution: getTrendDirection(repo, metrics.issueResolutionRate),
            contributorGrowth: getTrendDirection(repo, metrics.contributorGrowth)
        },
        recommendations: generateRecommendations(totalScore, metrics)
    };
}

function calculateIssueResolutionScore(openCount: number, closedCount: number): number {
    if (openCount === 0 && closedCount === 0) return 20; // Neutral
    if (openCount === 0) return 30; // Perfect!

    const ratio = closedCount / (openCount + closedCount);
    return Math.round(ratio * 30);
}

function calculateContributorGrowthScore(newContributors: number, activeContributors: number): number {
    if (activeContributors === 0) return 0;
    if (newContributors === 0) return 10; // Stable

    const growthRate = newContributors / activeContributors;
    if (growthRate > 0.3) return 25; // Excellent growth
    if (growthRate > 0.15) return 20; // Good growth
    if (growthRate > 0.05) return 15; // Moderate growth
    return 10; // Slow growth
}

function calculateActivityScore(eventCount: number): number {
    const dailyAverage = eventCount / 30;

    if (dailyAverage >= 10) return 25; // Very active
    if (dailyAverage >= 5) return 20; // Active
    if (dailyAverage >= 2) return 15; // Moderate
    if (dailyAverage >= 1) return 10; // Slow
    return 5; // Inactive
}

function calculateResponseTimeScore(repo: any, issues: any[]): number {
    const avgHours = calculateAverageResponseTime(issues);

    if (avgHours === 0) return 15; // No data
    if (avgHours <= 24) return 20; // Excellent
    if (avgHours <= 48) return 15; // Good
    if (avgHours <= 72) return 10; // Okay
    return 5; // Slow
}

function calculateAverageResponseTime(issues: any[]): number {
    if (!issues || issues.length === 0) return 0;

    const responseTimes = issues
        .filter((i: any) => i.created_at && i.updated_at)
        .map((i: any) => {
            const created = new Date(i.created_at).getTime();
            const updated = new Date(i.updated_at).getTime();
            return (updated - created) / (1000 * 60 * 60); // Hours
        });

    if (responseTimes.length === 0) return 0;

    const avg = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
    return Math.round(avg);
}

function getHealthGrade(score: number): string {
    if (score >= 90) return 'A+';
    if (score >= 80) return 'A';
    if (score >= 70) return 'B';
    if (score >= 60) return 'C';
    if (score >= 50) return 'D';
    return 'F';
}

function getTrendDirection(repo: any, currentScore: number): 'up' | 'down' | 'stable' {
    // TODO: Compare with historical data
    // For now, return stable
    return 'stable';
}

function generateRecommendations(totalScore: number, metrics: any): string[] {
    const recommendations: string[] = [];

    if (metrics.issueResolutionRate < 20) {
        recommendations.push('Focus on closing open issues - resolution rate is low');
    }

    if (metrics.contributorGrowth < 15) {
        recommendations.push('Attract more contributors - growth is stagnating');
    }

    if (metrics.activityScore < 15) {
        recommendations.push('Increase project activity - engagement is low');
    }

    if (metrics.responseTimeScore < 15) {
        recommendations.push('Improve response times to issues and PRs');
    }

    if (totalScore >= 80) {
        recommendations.push('Great job! Keep maintaining this healthy project');
    }

    return recommendations;
}
