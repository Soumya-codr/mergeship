import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { fetchUserRepositories } from '@/lib/github-graphql';

export async function GET(req: NextRequest) {
    try {
        const supabase = createServerClient();

        // Get authenticated user
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get user's GitHub access token
        const { data: session } = await supabase.auth.getSession();
        const accessToken = session?.session?.provider_token;

        if (!accessToken) {
            return NextResponse.json({ error: 'No GitHub access token found' }, { status: 400 });
        }

        // Fetch repositories from GitHub
        const repositories = await fetchUserRepositories(accessToken);

        // Filter repositories where user has admin/maintain access
        const maintainableRepos = repositories.filter((repo: any) =>
            repo.viewerPermission === 'ADMIN' ||
            repo.viewerPermission === 'MAINTAIN' ||
            repo.viewerPermission === 'WRITE'
        );

        // Format repositories for frontend
        const formattedRepos = maintainableRepos.map((repo: any) => ({
            github_repo_id: repo.id,
            repo_name: repo.name,
            repo_owner: repo.owner.login,
            full_name: repo.nameWithOwner,
            description: repo.description,
            stars: repo.stargazerCount,
            forks: repo.forkCount,
            watchers: repo.watchers.totalCount,
            open_issues: repo.issues.totalCount,
            primary_language: repo.primaryLanguage?.name,
            topics: repo.repositoryTopics.nodes.map((t: any) => t.topic.name),
            homepage_url: repo.homepageUrl,
            default_branch: repo.defaultBranchRef?.name || 'main',
            is_private: repo.isPrivate,
        }));

        return NextResponse.json({ repositories: formattedRepos });
    } catch (error: any) {
        console.error('Error fetching repositories:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch repositories' },
            { status: 500 }
        );
    }
}
