import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { getInstallationDetails, createInstallationClient } from '@/lib/github-client';

/**
 * GitHub App Installation Callback
 * Handles the redirect from GitHub after app installation
 */
export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const installationId = searchParams.get('installation_id');
    const setupAction = searchParams.get('setup_action');
    const code = searchParams.get('code');

    console.log('📥 Callback received:', { installationId, setupAction, code });

    // If no installation_id, user might have just completed setup
    // Redirect them to dashboard with a message to refresh organizations
    if (!installationId && setupAction === 'install') {
        return NextResponse.redirect(
            new URL('/maintainer/dashboard?message=installation_complete', request.url)
        );
    }

    if (!installationId) {
        return NextResponse.redirect(
            new URL('/maintainer/onboarding?error=missing_installation_id', request.url)
        );
    }

    try {
        const supabase = createServerClient();

        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
            return NextResponse.redirect(
                new URL('/auth/login?error=unauthorized', request.url)
            );
        }

        // Get installation details from GitHub
        const installation = await getInstallationDetails(Number(installationId));

        if (!installation || !installation.account) {
            throw new Error('Failed to get installation details');
        }

        // TypeScript safety - handle account union type
        const account = installation.account as any;

        // Create installation access token
        const octokit = await createInstallationClient(Number(installationId));
        const { data: tokenData } = await octokit.apps.createInstallationAccessToken({
            installation_id: Number(installationId),
        });

        // Store installation in database
        const { data: installationRecord, error: installError } = await supabase
            .from('github_installations')
            .upsert({
                installation_id: installation.id,
                account_login: account.login,
                account_id: account.id,
                account_type: account.type || 'Organization',
                access_token: tokenData.token,
                token_expires_at: tokenData.expires_at,
                permissions: installation.permissions,
                repository_selection: installation.repository_selection,
            })
            .select()
            .single();

        if (installError) {
            console.error('Failed to store installation:', installError);
            throw new Error('Failed to store installation');
        }

        // Check if organization already exists
        const { data: existingOrg } = await supabase
            .from('organizations')
            .select('id')
            .eq('login', account.login)
            .single();

        let orgId: string;

        if (existingOrg) {
            // Update existing organization
            const { data: updatedOrg, error: updateError } = await supabase
                .from('organizations')
                .update({
                    installation_id: installation.id,
                    access_token: tokenData.token,
                    token_expires_at: tokenData.expires_at,
                    connected: true,
                    app_installed_at: new Date().toISOString(),
                })
                .eq('id', existingOrg.id)
                .select()
                .single();

            if (updateError) {
                throw new Error('Failed to update organization');
            }

            orgId = updatedOrg.id;
        } else {
            // Create new organization
            const { data: newOrg, error: createError } = await supabase
                .from('organizations')
                .insert({
                    login: account.login,
                    name: account.login,
                    avatar_url: account.avatar_url,
                    installation_id: installation.id,
                    access_token: tokenData.token,
                    token_expires_at: tokenData.expires_at,
                    connected: true,
                    app_installed_at: new Date().toISOString(),
                })
                .select()
                .single();

            if (createError) {
                throw new Error('Failed to create organization');
            }

            orgId = newOrg.id;

            // Add current user as maintainer
            await supabase.from('organization_members').insert({
                organization_id: orgId,
                user_id: user.id,
                role: 'maintainer',
            });
        }

        // Fetch and sync organization data
        await syncOrganizationData(orgId, account.login, Number(installationId));

        // Redirect to dashboard with success message
        return NextResponse.redirect(
            new URL(`/maintainer/dashboard?org=${orgId}&success=connected`, request.url)
        );
    } catch (error) {
        console.error('Installation callback error:', error);
        return NextResponse.redirect(
            new URL('/maintainer/onboarding?error=installation_failed', request.url)
        );
    }
}

/**
 * Sync organization data from GitHub
 */
async function syncOrganizationData(orgId: string, orgLogin: string, installationId: number) {
    const supabase = createServerClient();
    const octokit = await createInstallationClient(installationId);

    try {
        // Fetch organization details
        const { data: orgData } = await octokit.orgs.get({ org: orgLogin });

        // Update organization with full details
        await supabase
            .from('organizations')
            .update({
                name: orgData.name || orgData.login,
                description: orgData.description,
                avatar_url: orgData.avatar_url,
                html_url: orgData.html_url,
                type: orgData.type,
                public_repos: orgData.public_repos,
                followers: orgData.followers || 0,
            })
            .eq('id', orgId);

        // Fetch and store repositories
        const { data: repos } = await octokit.repos.listForOrg({
            org: orgLogin,
            per_page: 100,
            sort: 'updated',
        });

        for (const repo of repos) {
            await supabase.from('repositories').upsert({
                organization_id: orgId,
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
            });
        }

        console.log(`Synced ${repos.length} repositories for ${orgLogin}`);
    } catch (error) {
        console.error('Failed to sync organization data:', error);
    }
}
