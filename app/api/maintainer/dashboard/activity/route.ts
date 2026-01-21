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

        // Get repository IDs for this maintainer
        const { data: repos } = await supabase
            .from('repositories')
            .select('id')
            .eq('maintainer_id', maintainer.id);

        const repoIds = repos?.map((r) => r.id) || [];

        if (repoIds.length === 0) {
            return NextResponse.json({ activities: [] });
        }

        // Fetch recent activity
        const { data: activities, error: activityError } = await supabase
            .from('repository_activity')
            .select(`
        id,
        repo_id,
        activity_type,
        actor_id,
        actor_type,
        metadata,
        created_at,
        repositories!inner(
          repo_name,
          full_name
        )
      `)
            .in('repo_id', repoIds)
            .order('created_at', { ascending: false })
            .limit(20);

        if (activityError) {
            console.error('Error fetching activities:', activityError);
            return NextResponse.json(
                { error: 'Failed to fetch activities' },
                { status: 500 }
            );
        }

        // Format activities
        const formattedActivities = activities?.map((activity: any) => ({
            id: activity.id,
            type: activity.activity_type,
            message: formatActivityMessage(activity),
            timestamp: activity.created_at,
            repository: {
                name: activity.repositories.repo_name,
                full_name: activity.repositories.full_name,
            },
            metadata: activity.metadata,
        })) || [];

        return NextResponse.json({ activities: formattedActivities });
    } catch (error: any) {
        console.error('Error fetching activity:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch activity' },
            { status: 500 }
        );
    }
}

function formatActivityMessage(activity: any): string {
    const { activity_type, metadata } = activity;

    switch (activity_type) {
        case 'issue_created':
            return `New issue created: ${metadata?.issue_title || 'Untitled'}`;
        case 'pr_opened':
            return `Pull request opened: ${metadata?.pr_title || 'Untitled'}`;
        case 'pr_merged':
            return `Pull request merged: ${metadata?.pr_title || 'Untitled'}`;
        case 'contributor_joined':
            return `${metadata?.contributor_name || 'A contributor'} joined the project`;
        case 'issue_assigned':
            return `Issue assigned to ${metadata?.contributor_name || 'a contributor'}`;
        case 'issue_completed':
            return `Issue completed: ${metadata?.issue_title || 'Untitled'}`;
        default:
            return `Activity: ${activity_type}`;
    }
}
