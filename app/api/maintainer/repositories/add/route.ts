import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

export async function POST(req: NextRequest) {
    try {
        const supabase = createServerClient();

        // Get authenticated user
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { repositories } = await req.json();

        if (!repositories || !Array.isArray(repositories)) {
            return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
        }

        // Check if maintainer profile exists
        let { data: maintainer } = await supabase
            .from('maintainers')
            .select('id')
            .eq('user_id', user.id)
            .single();

        // Create maintainer profile if it doesn't exist
        if (!maintainer) {
            const userData = user.user_metadata;
            const { data: newMaintainer, error: maintainerError } = await supabase
                .from('maintainers')
                .insert({
                    user_id: user.id,
                    github_username: userData.user_name || userData.preferred_username,
                    github_id: userData.provider_id,
                    avatar_url: userData.avatar_url,
                    email: user.email,
                })
                .select()
                .single();

            if (maintainerError || !newMaintainer) {
                console.error('Error creating maintainer:', maintainerError);
                return NextResponse.json(
                    { error: 'Failed to create maintainer profile' },
                    { status: 500 }
                );
            }

            maintainer = newMaintainer;
        }

        // Add repositories to database
        const reposToInsert = repositories.map((repo: any) => ({
            maintainer_id: maintainer!.id,
            github_repo_id: repo.github_repo_id,
            repo_name: repo.repo_name,
            repo_owner: repo.repo_owner,
            full_name: repo.full_name,
            description: repo.description,
            stars: repo.stars,
            forks: repo.forks,
            watchers: repo.watchers,
            open_issues: repo.open_issues,
            primary_language: repo.primary_language,
            topics: repo.topics,
            homepage_url: repo.homepage_url,
            default_branch: repo.default_branch,
            is_private: repo.is_private,
            is_active: true,
            last_synced_at: new Date().toISOString(),
        }));

        const { data: insertedRepos, error: repoError } = await supabase
            .from('repositories')
            .upsert(reposToInsert, { onConflict: 'github_repo_id' })
            .select();

        if (repoError) {
            console.error('Error inserting repositories:', repoError);
            return NextResponse.json(
                { error: 'Failed to save repositories' },
                { status: 500 }
            );
        }

        // Create default settings for each repository
        const settingsToInsert = insertedRepos?.map((repo: any) => ({
            repo_id: repo.id,
            auto_recommend_issues: true,
            preferred_labels: ['good first issue', 'help wanted'],
            difficulty_levels: {
                easy: [],
                medium: [],
                hard: [],
            },
            min_contributor_level: 'beginner',
            require_approval: false,
        })) || [];

        if (settingsToInsert.length > 0) {
            const { error: settingsError } = await supabase
                .from('repository_settings')
                .upsert(settingsToInsert, { onConflict: 'repo_id' });

            if (settingsError) {
                console.error('Error creating repository settings:', settingsError);
            }
        }

        return NextResponse.json({
            success: true,
            repositories: insertedRepos || [],
        });
    } catch (error: any) {
        console.error('Error adding repositories:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to add repositories' },
            { status: 500 }
        );
    }
}
