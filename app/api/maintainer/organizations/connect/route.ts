import { NextRequest, NextResponse } from 'next/server';

const GITHUB_APP_CLIENT_ID = process.env.GITHUB_APP_CLIENT_ID!;
const GITHUB_APP_SLUG = process.env.GITHUB_APP_SLUG || 'mergeship';

/**
 * Initiate GitHub App installation for an organization
 */
export async function POST(request: NextRequest) {
    try {
        const { orgLogin } = await request.json();

        // Build GitHub App installation URL
        const installUrl = new URL(`https://github.com/apps/${GITHUB_APP_SLUG}/installations/new`);

        // Add suggested target organization if provided
        if (orgLogin) {
            installUrl.searchParams.set('suggested_target_id', orgLogin);
        }

        // Set callback URL
        const callbackUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/github/install/callback`;
        installUrl.searchParams.set('state', 'install');

        return NextResponse.json({
            installUrl: installUrl.toString(),
        });
    } catch (error) {
        console.error('Failed to generate install URL:', error);
        return NextResponse.json(
            { error: 'Failed to generate installation URL' },
            { status: 500 }
        );
    }
}

/**
 * Get connection status for an organization
 */
export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const orgId = searchParams.get('orgId');

    if (!orgId) {
        return NextResponse.json(
            { error: 'Organization ID required' },
            { status: 400 }
        );
    }

    try {
        const { createServerClient } = await import('@/lib/supabase-server');
        const supabase = createServerClient();

        const { data: org, error } = await supabase
            .from('organizations')
            .select('id, login, connected, installation_id, token_expires_at')
            .eq('id', orgId)
            .single();

        if (error || !org) {
            return NextResponse.json(
                { error: 'Organization not found' },
                { status: 404 }
            );
        }

        const isExpired = org.token_expires_at
            ? new Date(org.token_expires_at) < new Date()
            : false;

        return NextResponse.json({
            connected: org.connected && !isExpired,
            installationId: org.installation_id,
            expiresAt: org.token_expires_at,
            needsReconnect: isExpired,
        });
    } catch (error) {
        console.error('Failed to check connection status:', error);
        return NextResponse.json(
            { error: 'Failed to check connection status' },
            { status: 500 }
        );
    }
}
