import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { fetchOrgRepositories, fetchOrgIssues, fetchOrgPullRequests, fetchOrgMembers } from '@/lib/github-client';

/**
 * GET /api/maintainer/organizations
 * Fetch all organizations with real GitHub data
 */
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
            .select('*')
            .eq('connected', true)
            .order('created_at', { ascending: false });

        if (orgsError) {
            console.error('Error fetching organizations:', orgsError);
            return NextResponse.json(
                { error: 'Failed to fetch organizations' },
                { status: 500 }
            );
        }

        if (!organizations || organizations.length === 0) {
            return NextResponse.json({
                success: true,
                organizations: [],
                message: 'No connected organizations found. Please connect an organization first.',
            });
        }

        // Enhance each organization with real GitHub data
        const enhancedOrgs = await Promise.all(
            organizations.map(async (org) => {
                try {
                    if (!org.installation_id) {
                        return {
                            ...org,
                            stats: {
                                total_repos: 0,
                                active_repos: 0,
                                total_stars: 0,
                                open_issues: 0,
                                open_prs: 0,
                                contributors: 0,
                            },
                            error: 'No installation ID - please reconnect organization',
                        };
                    }

                    // Fetch real data from GitHub
                    const [repos, issues, prs, members] = await Promise.all([
                        fetchOrgRepositories(org.login, org.installation_id).catch(() => []),
                        fetchOrgIssues(org.login, org.installation_id, 'open').catch(() => []),
                        fetchOrgPullRequests(org.login, org.installation_id, 'open').catch(() => []),
                        fetchOrgMembers(org.login, org.installation_id).catch(() => []),
                    ]);

                    // Calculate stats from real GitHub data
                    const totalStars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
                    const totalForks = repos.reduce((sum, repo) => sum + (repo.forks_count || 0), 0);
                    const openIssues = issues.length;
                    const openPRs = prs.length;

                    // Update our database with latest repo data
                    for (const repo of repos.slice(0, 50)) { // Limit to 50 repos to avoid slowdown
                        await supabase.from('repositories').upsert({
                            organization_id: org.id,
                            github_id: repo.id,
                            name: repo.name,
                            full_name: repo.full_name,
                            description: repo.description,
                            private: repo.private,
                            html_url: repo.html_url,
                            stargazers_count: repo.stargazers_count,
                            watchers_count: repo.watchers_count,
                            forks_count: repo.forks_count,
                            open_issues_count: repo.open_issues_count,
                            language: repo.language,
                            default_branch: repo.default_branch,
                            is_active: true,
                        }, {
                            onConflict: 'github_id',
                        });
                    }

                    return {
                        ...org,
                        stats: {
                            total_repos: repos.length,
                            active_repos: repos.filter(r => !r.archived).length,
                            total_stars: totalStars,
                            total_forks: totalForks,
                            open_issues: openIssues,
                            open_prs: openPRs,
                            contributors: members.length,
                        },
                        repositories: repos.slice(0, 10), // Return top 10 repos
                    };
                } catch (error) {
                    console.error(`Error fetching data for ${org.login}:`, error);
                    return {
                        ...org,
                        stats: {
                            total_repos: 0,
                            active_repos: 0,
                            total_stars: 0,
                            open_issues: 0,
                            open_prs: 0,
                            contributors: 0,
                        },
                        error: 'Failed to fetch GitHub data',
                    };
                }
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
