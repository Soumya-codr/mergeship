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
    const state = searchParams.get('state');

    console.log('📥 Callback received:', { installationId, setupAction, state: state?.substring(0, 10) + '...' });

    // Validate state token first
    if (!state) {
        console.error('❌ No state parameter in callback');
        return NextResponse.redirect(
            new URL('/maintainer/onboarding?error=invalid_state', request.url)
        );
    }

    // If no installation_id, user might have just completed setup
    // Redirect them to dashboard with a message to refresh organizations
    if (!installationId && setupAction === 'install') {
        console.log('⚠️ Setup completed but no installation_id yet');
        return NextResponse.redirect(
            new URL('/maintainer/dashboard?message=installation_complete', request.url)
        );
    }

    if (!installationId) {
        console.error('❌ No installation_id in callback');
        return NextResponse.redirect(
            new URL('/maintainer/onboarding?error=missing_installation_id', request.url)
        );
    }

    try {
        const supabase = createServerClient();

        // Validate and consume the state token
        const { data: stateToken, error: stateError } = await supabase
            .from('installation_state_tokens')
            .select('*')
            .eq('token', state)
            .eq('used', false)
            .single();

        if (stateError || !stateToken) {
            console.error('❌ Invalid or expired state token:', stateError);
            return NextResponse.redirect(
                new URL('/maintainer/onboarding?error=invalid_state', request.url)
            );
        }

        // Check if token is expired
        if (new Date(stateToken.expires_at) < new Date()) {
            console.error('❌ State token expired');
            return NextResponse.redirect(
                new URL('/maintainer/onboarding?error=state_expired', request.url)
            );
        }

        // Mark token as used
        await supabase
            .from('installation_state_tokens')
            .update({ used: true, used_at: new Date().toISOString() })
            .eq('id', stateToken.id);

        const userId = stateToken.user_id;
        console.log('✅ Valid state token for user:', userId);

        // Get installation details from GitHub
        const installation = await getInstallationDetails(Number(installationId));

        if (!installation || !installation.account) {
            throw new Error('Failed to get installation details');
        }

        // TypeScript safety - handle account union type
        const account = installation.account as any;

        console.log('📦 Installation details:', {
            id: installation.id,
            account: account.login,
            type: account.type
        });

        // Create installation access token (not stored in DB anymore)
        const octokit = await createInstallationClient(Number(installationId));
        await octokit.apps.createInstallationAccessToken({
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
                permissions: installation.permissions,
                repository_selection: installation.repository_selection,
            }, {
                onConflict: 'installation_id'
            })
            .select()
            .single();

        if (installError) {
            console.error('❌ Failed to store installation:', installError);
            throw new Error('Failed to store installation');
        }

        console.log('✅ Stored GitHub installation');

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
                    github_installation_id: installation.id,
                })
                .eq('id', existingOrg.id)
                .select()
                .single();

            if (updateError || !updatedOrg) {
                console.error('❌ Failed to update organization:', updateError);
                throw new Error('Failed to update organization');
            }

            orgId = updatedOrg.id;
            console.log('✅ Updated existing organization:', orgId);
        } else {
            // Create new organization
            const { data: newOrg, error: createError } = await supabase
                .from('organizations')
                .insert({
                    login: account.login,
                    name: account.login,
                    avatar_url: account.avatar_url,
                    github_installation_id: installation.id,
                    github_id: account.id,
                    type: account.type || 'Organization',
                    webhook_secret: 'temp_secret_' + Date.now(),
                    permissions: installation.permissions,
                    repository_selection: installation.repository_selection,
                })
                .select()
                .single();

            if (createError || !newOrg) {
                console.error('❌ Failed to create organization:', createError);
                throw new Error('Failed to create organization');
            }

            orgId = newOrg.id;
            console.log('✅ Created new organization:', orgId);

            // Add current user as maintainer
            await supabase.from('organization_members').insert({
                organization_id: orgId,
                user_id: userId,
                role: 'maintainer',
            });

            console.log('✅ Added user as maintainer');
        }

        // Fetch and sync organization data in background
        syncOrganizationData(orgId, account.login, Number(installationId)).catch((error) => {
            console.error('⚠️ Background sync failed:', error);
        });

        console.log('🎉 Installation complete! Redirecting to dashboard...');

        // Redirect to dashboard with success message
        return NextResponse.redirect(
            new URL(`/maintainer/dashboard?org=${orgId}&success=connected`, request.url)
        );
    } catch (error) {
        console.error('💥 Installation callback error:', error);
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

        console.log(`✅ Synced ${repos.length} repositories for ${orgLogin}`);
    } catch (error) {
        console.error('❌ Failed to sync organization data:', error);
        throw error;
    }
}
