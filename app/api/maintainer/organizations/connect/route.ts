import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';
import { randomBytes } from 'crypto';

const GITHUB_APP_SLUG = process.env.GITHUB_APP_SLUG || 'mergeship-ayush-patel-56';

/**
 * Initiate GitHub App installation for an organization
 * GitHub will show user ONLY the organizations they have access to
 */
export async function POST(request: NextRequest) {
    try {
        const supabase = createServerClient();

        // Get current user - MUST be authenticated
        const { data: { user }, error: userError } = await supabase.auth.getUser();

        if (userError || !user) {
            return NextResponse.json(
                { error: 'You must be logged in to connect an organization' },
                { status: 401 }
            );
        }

        // Generate a secure state token
        const token = randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes from now

        // Store the state token in the database
        const { error: tokenError } = await supabase
            .from('installation_state_tokens')
            .insert({
                token,
                user_id: user.id,
                expires_at: expiresAt.toISOString(),
            });

        if (tokenError) {
            console.error('Failed to store state token:', tokenError);
            return NextResponse.json(
                { error: 'Failed to generate installation token' },
                { status: 500 }
            );
        }

        // Build GitHub App installation URL with state parameter
        const installUrl = new URL(`https://github.com/apps/${GITHUB_APP_SLUG}/installations/new`);
        installUrl.searchParams.set('state', token);

        console.log('🔐 Generated installation state token for user:', user.id);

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
        const supabase = createServerClient();

        const { data: org, error } = await supabase
            .from('organizations')
            .select('id, login, github_installation_id')
            .eq('id', orgId)
            .single();

        if (error || !org) {
            return NextResponse.json(
                { error: 'Organization not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({
            connected: !!org.github_installation_id,
            installationId: org.github_installation_id,
        });
    } catch (error) {
        console.error('Failed to check connection status:', error);
        return NextResponse.json(
            { error: 'Failed to check connection status' },
            { status: 500 }
        );
    }
}
