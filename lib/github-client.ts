import { Octokit } from '@octokit/rest';
import { createAppAuth } from '@octokit/auth-app';
import { createServerClient } from '@/lib/supabase-server';

/**
 * GitHub App credentials from environment
 */
console.log('RAW ENV CHECK:', {
    GITHUB_APP_ID: process.env.GITHUB_APP_ID,
    GITHUB_APP_CLIENT_ID: process.env.GITHUB_APP_CLIENT_ID,
    GITHUB_APP_PRIVATE_KEY: process.env.GITHUB_APP_PRIVATE_KEY?.substring(0, 100) + '...',
    GITHUB_APP_PRIVATE_KEY_type: typeof process.env.GITHUB_APP_PRIVATE_KEY,
    GITHUB_APP_PRIVATE_KEY_length: process.env.GITHUB_APP_PRIVATE_KEY?.length,
});

const GITHUB_APP_ID = process.env.GITHUB_APP_ID!;
const GITHUB_APP_PRIVATE_KEY = process.env.GITHUB_APP_PRIVATE_KEY!;
const GITHUB_APP_CLIENT_ID = process.env.GITHUB_APP_CLIENT_ID!;
const GITHUB_APP_CLIENT_SECRET = process.env.GITHUB_APP_CLIENT_SECRET!;

// Validation
console.log('DEBUG: GITHUB_APP_PRIVATE_KEY type:', typeof GITHUB_APP_PRIVATE_KEY);
console.log('DEBUG: GITHUB_APP_PRIVATE_KEY length:', GITHUB_APP_PRIVATE_KEY?.length);
console.log('DEBUG: GITHUB_APP_PRIVATE_KEY first 50 chars:', GITHUB_APP_PRIVATE_KEY?.substring(0, 50));
console.log('DEBUG: Truthy check:', !!GITHUB_APP_PRIVATE_KEY);

if (!GITHUB_APP_PRIVATE_KEY) {
    console.error('GITHUB_APP_PRIVATE_KEY is undefined!');
    console.error('Available env vars:', Object.keys(process.env).filter(k => k.includes('GITHUB')));
    throw new Error('GITHUB_APP_PRIVATE_KEY environment variable is not set');
}

/**
 * Create an authenticated Octokit instance for a specific installation
 */
export async function createInstallationClient(installationId: number): Promise<Octokit> {
    const octokit = new Octokit({
        authStrategy: createAppAuth,
        auth: {
            appId: GITHUB_APP_ID,
            privateKey: GITHUB_APP_PRIVATE_KEY.replace(/\\n/g, '\n'),
            installationId,
        },
    });

    return octokit;
}

/**
 * Create an Octokit client using stored organization credentials
 */
export async function createOrgClient(orgId: string): Promise<Octokit | null> {
    const supabase = createServerClient();

    const { data: org, error } = await supabase
        .from('organizations')
        .select('installation_id, access_token, token_expires_at')
        .eq('id', orgId)
        .single();

    if (error || !org || !org.installation_id) {
        console.error('Failed to get organization credentials:', error);
        return null;
    }

    // Check if token is expired
    if (org.token_expires_at && new Date(org.token_expires_at) < new Date()) {
        // Refresh the token
        const octokit = await createInstallationClient(org.installation_id);
        await refreshOrgToken(orgId, org.installation_id);
        return octokit;
    }

    // Use stored access token if available and valid
    if (org.access_token) {
        return new Octokit({
            auth: org.access_token,
        });
    }

    // Fallback to creating from installation
    return createInstallationClient(org.installation_id);
}

/**
 * Refresh and store organization access token
 */
async function refreshOrgToken(orgId: string, installationId: number): Promise<void> {
    const octokit = await createInstallationClient(installationId);

    // Get a new installation access token
    const { data } = await octokit.apps.createInstallationAccessToken({
        installation_id: installationId,
    });

    const supabase = createServerClient();

    await supabase
        .from('organizations')
        .update({
            access_token: data.token,
            token_expires_at: data.expires_at,
        })
        .eq('id', orgId);
}

/**
 * Exchange authorization code for installation access token
 */
export async function exchangeCodeForToken(code: string): Promise<{
    token: string;
    expiresAt: string;
}> {
    const response = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
        },
        body: JSON.stringify({
            client_id: GITHUB_APP_CLIENT_ID,
            client_secret: GITHUB_APP_CLIENT_SECRET,
            code,
        }),
    });

    const data = await response.json();

    if (data.error) {
        throw new Error(data.error_description || 'Failed to exchange code for token');
    }

    return {
        token: data.access_token,
        expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(), // 8 hours
    };
}

/**
 * Get installation details from GitHub
 */
export async function getInstallationDetails(installationId: number) {
    const octokit = await createInstallationClient(installationId);

    const { data: installation } = await octokit.apps.getInstallation({
        installation_id: installationId,
    });

    return installation;
}

/**
 * Fetch all repositories for an organization
 */
export async function fetchOrgRepositories(orgLogin: string, installationId: number) {
    const octokit = await createInstallationClient(installationId);

    const { data: repos } = await octokit.repos.listForOrg({
        org: orgLogin,
        per_page: 100,
        sort: 'updated',
    });

    return repos;
}

/**
 * Fetch organization members
 */
export async function fetchOrgMembers(orgLogin: string, installationId: number) {
    const octokit = await createInstallationClient(installationId);

    const { data: members } = await octokit.orgs.listMembers({
        org: orgLogin,
        per_page: 100,
    });

    return members;
}

/**
 * Fetch issues across all organization repositories
 */
export async function fetchOrgIssues(orgLogin: string, installationId: number, state: 'open' | 'closed' | 'all' = 'open') {
    const octokit = await createInstallationClient(installationId);

    const repos = await fetchOrgRepositories(orgLogin, installationId);
    const allIssues = [];

    for (const repo of repos) {
        try {
            const { data: issues } = await octokit.issues.listForRepo({
                owner: orgLogin,
                repo: repo.name,
                state,
                per_page: 100,
            });

            allIssues.push(...issues.filter(issue => !issue.pull_request));
        } catch (error) {
            console.error(`Failed to fetch issues for ${repo.name}:`, error);
        }
    }

    return allIssues;
}

/**
 * Fetch pull requests across all organization repositories
 */
export async function fetchOrgPullRequests(orgLogin: string, installationId: number, state: 'open' | 'closed' | 'all' = 'open') {
    const octokit = await createInstallationClient(installationId);

    const repos = await fetchOrgRepositories(orgLogin, installationId);
    const allPRs = [];

    for (const repo of repos) {
        try {
            const { data: prs } = await octokit.pulls.list({
                owner: orgLogin,
                repo: repo.name,
                state,
                per_page: 100,
            });

            allPRs.push(...prs);
        } catch (error) {
            console.error(`Failed to fetch PRs for ${repo.name}:`, error);
        }
    }

    return allPRs;
}
