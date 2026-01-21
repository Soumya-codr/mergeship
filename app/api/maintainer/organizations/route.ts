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

        // Fetch organizations where user is a maintainer
        const { data: organizations, error: orgsError } = await supabase
            .from('organizations')
            .select(`
        *,
        repositories (
          id,
          name,
          full_name,
          stargazers_count,
          open_issues_count,
          is_active
        )
      `)
            .order('created_at', { ascending: false });

        if (orgsError) {
            console.error('Error fetching organizations:', orgsError);
            return NextResponse.json(
                { error: 'Failed to fetch organizations' },
                { status: 500 }
            );
        }

        // Enhance each organization with stats
        const enhancedOrgs = await Promise.all(
            organizations.map(async (org) => {
                // Count active repos
                const activeRepos = org.repositories?.filter((r: any) => r.is_active) || [];

                // Get total issues and PRs for this org
                const { count: totalIssues } = await supabase
                    .from('issues')
                    .select('*', { count: 'exact', head: true })
                    .in('repo_id', activeRepos.map((r: any) => r.id))
                    .eq('state', 'open');

                const { count: totalPRs } = await supabase
                    .from('pull_requests')
                    .select('*', { count: 'exact', head: true })
                    .in('repo_id', activeRepos.map((r: any) => r.id))
                    .eq('state', 'open');

                // Get contributor count
                const { count: contributorCount } = await supabase
                    .from('users')
                    .select('*', { count: 'exact', head: true })
                    .eq('role', 'contributor');

                return {
                    ...org,
                    stats: {
                        total_repos: org.repositories?.length || 0,
                        active_repos: activeRepos.length,
                        total_stars: activeRepos.reduce((sum: number, r: any) => sum + (r.stargazers_count || 0), 0),
                        open_issues: totalIssues || 0,
                        open_prs: totalPRs || 0,
                        contributors: contributorCount || 0,
                    },
                };
            })
        );

        return NextResponse.json({
            success: true,
            organizations: enhancedOrgs,
        });
    } catch (error) {
        console.error('Error in organizations API:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
