import { NextRequest, NextResponse } from 'next/server';

const GITHUB_APP_CLIENT_ID = process.env.GITHUB_APP_CLIENT_ID!;
// Temporarily hardcode to test
const GITHUB_APP_SLUG = 'mergeship-ayush-patel-56';

console.log('🔍 DEBUG - GITHUB_APP_SLUG:', GITHUB_APP_SLUG);
console.log('🔍 DEBUG - From ENV:', process.env.GITHUB_APP_SLUG);

/**
 * Initiate GitHub App installation for an organization
 * GitHub will show user ONLY the organizations they have access to
 */
export async function POST(request: NextRequest) {
    try {
        // Build GitHub App installation URL
        // GitHub will automatically show organizations where user is admin/owner
        const installUrl = new URL(`https://github.com/apps/${GITHUB_APP_SLUG}/installations/new`);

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
