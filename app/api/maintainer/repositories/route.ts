import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

export async function GET(req: NextRequest) {
    try {
        const supabase = createServerClient();

        // Get authenticated user
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Get maintainer profile
        const { data: maintainer } = await supabase
            .from('maintainers')
            .select('id')
            .eq('user_id', user.id)
            .single();

        if (!maintainer) {
            return NextResponse.json({ error: 'Maintainer profile not found' }, { status: 404 });
        }

        // Fetch all repositories for this maintainer
        const { data: repositories, error: repoError } = await supabase
            .from('repositories')
            .select('*')
            .eq('maintainer_id', maintainer.id)
            .order('created_at', { ascending: false });

        if (repoError) {
            console.error('Error fetching repositories:', repoError);
            return NextResponse.json(
                { error: 'Failed to fetch repositories' },
                { status: 500 }
            );
        }

        return NextResponse.json({ repositories: repositories || [] });
    } catch (error: any) {
        console.error('Error:', error);
        return NextResponse.json(
            { error: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}
