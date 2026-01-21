import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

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

        // Fetch dashboard statistics
        const stats = {
            total_repos: 0,
            active_contributors: 0,
            open_issues: 0,
            pending_prs: 0,
            pending_applications: 0,
        };

        // Get total repositories
        const { count: repoCount } = await supabase
            .from('repositories')
            .select('*', { count: 'exact', head: true })
            .eq('maintainer_id', maintainer.id)
            .eq('is_active', true);

        stats.total_repos = repoCount || 0;

        // Get repository IDs for this maintainer
        const { data: repos } = await supabase
            .from('repositories')
            .select('id')
            .eq('maintainer_id', maintainer.id);

        const repoIds = repos?.map((r) => r.id) || [];

        if (repoIds.length === 0) {
            return NextResponse.json({ stats });
        }

        // Get open issues count
        const { count: issueCount } = await supabase
            .from('issues')
            .select('*', { count: 'exact', head: true })
            .in('repo_id', repoIds)
            .eq('status', 'open');

        stats.open_issues = issueCount || 0;

        // Get pending applications
        const { count: applicationCount } = await supabase
            .from('contributor_applications')
            .select('*', { count: 'exact', head: true })
            .in('repo_id', repoIds)
            .eq('status', 'pending');

        stats.pending_applications = applicationCount || 0;

        // Get unique active contributors
        const { data: activeContributors } = await supabase
            .from('contributor_applications')
            .select('contributor_id')
            .in('repo_id', repoIds)
            .in('status', ['approved', 'pending']);

        const uniqueContributors = new Set(
            activeContributors?.map((a) => a.contributor_id) || []
        );
        stats.active_contributors = uniqueContributors.size;

        return NextResponse.json({ stats });
    } catch (error: any) {
        console.error('Error fetching dashboard stats:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch dashboard stats' },
            { status: 500 }
        );
    }
}
