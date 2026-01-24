import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { getInstallationDetails, createInstallationClient } from '@/lib/github-client';

/**
 * Manual sync endpoint for already-installed GitHub Apps
 * GET /api/github/sync-installation?installation_id=xxxxx
 */
export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const installationId = searchParams.get('installation_id');

    if (!installationId) {
        return NextResponse.json(
            { error: 'installation_id required' },
            { status: 400 }
        );
    }

    try {
        const supabase = createServerClient();

        // Get current user
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
            return NextResponse.json(
                { error: 'Unauthorized - please login first' },
                { status: 401 }
            );
        }

        // Get installation details from GitHub
        const installation = await getInstallationDetails(Number(installationId));

        if (!installation || !installation.account) {
            return NextResponse.json(
                { error: 'Installation not found' },
                { status: 404 }
            );
        }

        const account = installation.account as any;

        // Create installation access token
        const octokit = await createInstallationClient(Number(installationId));
        const { data: tokenData } = await octokit.apps.createInstallationAccessToken({
            installation_id: Number(installationId),
        });

        // Store installation in database
        await supabase
            .from('github_installations')
            .upsert({
                installation_id: installation.id,
                account_login: account.login,
                account_id: account.id,
                account_type: account.type || 'Organization',
                permissions: installation.permissions,
                repository_selection: installation.repository_selection,
            });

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
                console.error('Failed to update organization:', updateError);
                return NextResponse.json(
                    { error: 'Failed to update organization in database' },
                    { status: 500 }
                );
            }

            orgId = updatedOrg.id;
        } else {
            // Create new organization
            const { data: newOrg, error: insertError } = await supabase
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

            if (insertError || !newOrg) {
                console.error('Failed to create organization:', insertError);
                return NextResponse.json(
                    { error: 'Failed to create organization in database' },
                    { status: 500 }
                );
            }

            orgId = newOrg.id;

            // Add current user as maintainer
            await supabase.from('organization_members').insert({
                organization_id: orgId,
                user_id: user.id,
                role: 'maintainer',
            });
        }

        return NextResponse.json({
            success: true,
            message: 'Organization connected successfully!',
            organization: {
                id: orgId,
                login: account.login,
                installation_id: installation.id,
            },
            redirect: `/maintainer/dashboard?org=${orgId}&success=connected`,
        });

    } catch (error: any) {
        console.error('Sync installation error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to sync installation' },
            { status: 500 }
        );
    }
}
