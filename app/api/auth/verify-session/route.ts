import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

/**
 * Verify if user has an active session
 */
export async function GET() {
    try {
        const supabase = createServerClient();

        const { data: { user }, error } = await supabase.auth.getUser();

        if (error || !user) {
            return NextResponse.json(
                { authenticated: false },
                { status: 401 }
            );
        }

        return NextResponse.json({
            authenticated: true,
            user: {
                id: user.id,
                email: user.email,
            },
        });
    } catch (error) {
        console.error('Session verification error:', error);
        return NextResponse.json(
            { authenticated: false },
            { status: 500 }
        );
    }
}
