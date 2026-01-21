import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

export async function GET(request: NextRequest) {
    try {
        const supabase = createServerClient();
        const { searchParams } = new URL(request.url);

        // Get filter parameters
        const repoId = searchParams.get('repo_id');
        const skillLevel = searchParams.get('skill_level');
        const minXP = searchParams.get('min_xp');

        // Get current user
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Build query for contributors
        let query = supabase
            .from('users')
            .select(`
        *,
        achievements (
          id,
          achievement_type,
          achievement_name,
          unlocked_at
        ),
        xp_transactions (
          id,
          amount,
          created_at
        )
      `)
            .in('role', ['contributor', 'both'])
            .order('total_xp', { ascending: false });

        // Apply filters
        if (skillLevel) {
            query = query.eq('skill_level', skillLevel);
        }
        if (minXP) {
            query = query.gte('total_xp', parseInt(minXP));
        }

        const { data: contributors, error: contributorsError } = await query;

        if (contributorsError) {
            console.error('Error fetching contributors:', contributorsError);
            return NextResponse.json(
                { error: 'Failed to fetch contributors' },
                { status: 500 }
            );
        }

        // Enhance contributor data
        const enhancedContributors = await Promise.all(
            contributors.map(async (contributor) => {
                // Get PR count
                const { count: prCount } = await supabase
                    .from('pull_requests')
                    .select('*', { count: 'exact', head: true })
                    .eq('author_github_id', contributor.github_id);

                // Get recent activity (last 7 days)
                const sevenDaysAgo = new Date();
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

                const { count: recentActivity } = await supabase
                    .from('xp_transactions')
                    .select('*', { count: 'exact', head: true })
                    .eq('user_id', contributor.id)
                    .gte('created_at', sevenDaysAgo.toISOString());

                // Calculate activity status
                const isActive = recentActivity && recentActivity > 0;
                const lastActivityDays = contributor.last_active_at
                    ? Math.floor((Date.now() - new Date(contributor.last_active_at).getTime()) / (1000 * 60 * 60 * 24))
                    : null;

                return {
                    ...contributor,
                    stats: {
                        total_prs: prCount || 0,
                        recent_activity_count: recentActivity || 0,
                        achievement_count: contributor.achievements?.length || 0,
                        is_active: isActive,
                        last_activity_days: lastActivityDays,
                    },
                };
            })
        );

        // Calculate summary stats
        const summary = {
            total_contributors: enhancedContributors.length,
            active_contributors: enhancedContributors.filter(c => c.stats.is_active).length,
            total_xp: enhancedContributors.reduce((sum, c) => sum + (c.total_xp || 0), 0),
            total_prs: enhancedContributors.reduce((sum, c) => sum + (c.stats.total_prs || 0), 0),
            skill_distribution: {
                BEGINNER: enhancedContributors.filter(c => c.skill_level === 'BEGINNER').length,
                INTERMEDIATE: enhancedContributors.filter(c => c.skill_level === 'INTERMEDIATE').length,
                ADVANCED: enhancedContributors.filter(c => c.skill_level === 'ADVANCED').length,
                EXPERT: enhancedContributors.filter(c => c.skill_level === 'EXPERT').length,
            },
        };

        return NextResponse.json({
            success: true,
            contributors: enhancedContributors,
            summary,
        });
    } catch (error) {
        console.error('Error in contributors API:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
