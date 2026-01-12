import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { fetchGitHubStats } from '@/lib/github-graphql'

// Force dynamic rendering for this API route
export const dynamic = 'force-dynamic'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

export async function POST(request: NextRequest) {
    try {
        const { userId, username, accessToken } = await request.json()

        if (!userId || !username) {
            return NextResponse.json({ error: 'Missing parameters' }, { status: 400 })
        }

        // Check if we have proper environment variables
        if (!supabaseUrl || !serviceRoleKey || supabaseUrl.includes('placeholder')) {
            return NextResponse.json({
                success: true,
                message: 'Demo mode - sync skipped'
            })
        }

        const supabase = createClient(supabaseUrl, serviceRoleKey)

        try {
            // Dynamically import GitHub manager to avoid build-time issues
            const { GitHubAppManager } = await import('@/lib/github')

            // Fetch real GitHub profile data (REST API)
            const githubManager = new GitHubAppManager()
            const profileAnalysis = await githubManager.analyzeGitHubProfile(username)

            // Fetch contribution stats (GraphQL API) - only if access token provided
            let contributionStats = {
                totalPRs: 0,
                totalIssues: 0,
                currentStreak: 0,
                bestStreak: 0
            }

            if (accessToken) {
                try {
                    console.log('Fetching GitHub stats via GraphQL for:', username)
                    contributionStats = await fetchGitHubStats(username, accessToken)
                    console.log('GraphQL stats:', contributionStats)
                } catch (graphqlError) {
                    console.error('GraphQL fetch error (continuing with zeros):', graphqlError)
                    // Continue with zeros - not critical
                }
            } else {
                console.warn('No access token provided - skipping GraphQL stats')
            }

            // Update database with combined data
            const { error } = await supabase
                .from('users')
                .update({
                    skill_level: profileAnalysis.skillLevel,
                    primary_languages: profileAnalysis.primaryLanguages,
                    frameworks: profileAnalysis.frameworks,
                    total_xp: Math.max(100, profileAnalysis.stats.totalStars * 10), // XP based on stars
                    total_prs: contributionStats.totalPRs,
                    total_issues: contributionStats.totalIssues,
                    current_streak: contributionStats.currentStreak,
                    best_streak: contributionStats.bestStreak,
                    experience_areas: profileAnalysis.primaryLanguages.map((lang: string) => lang.toLowerCase()),
                    settings: {
                        last_analyzed: new Date().toISOString(),
                        sync_method: accessToken ? 'rest_and_graphql' : 'rest_only',
                        github_stats: profileAnalysis.stats
                    }
                })
                .eq('id', userId)

            if (error) {
                console.error('Database update error:', error)
                throw error
            }

            return NextResponse.json({
                success: true,
                data: {
                    skillLevel: profileAnalysis.skillLevel,
                    primaryLanguages: profileAnalysis.primaryLanguages,
                    frameworks: profileAnalysis.frameworks,
                    stats: profileAnalysis.stats,
                    contributions: contributionStats
                }
            })

        } catch (githubError: any) {
            // Fallback to basic data if GitHub API fails
            console.error('GitHub analysis error:', githubError)

            const { error } = await supabase
                .from('users')
                .update({
                    skill_level: 'INTERMEDIATE',
                    primary_languages: ['JavaScript', 'TypeScript'],
                    frameworks: ['React', 'Next.js'],
                    total_xp: 100,
                    experience_areas: ['frontend'],
                    settings: {
                        last_analyzed: new Date().toISOString(),
                        sync_method: 'fallback',
                        error: githubError.message
                    }
                })
                .eq('id', userId)

            if (error) {
                console.error('Database update error:', error)
                return NextResponse.json({ error: error.message }, { status: 500 })
            }

            return NextResponse.json({
                success: true,
                message: 'Sync completed with fallback data',
                data: {
                    skillLevel: 'INTERMEDIATE',
                    primaryLanguages: ['JavaScript', 'TypeScript'],
                    frameworks: ['React', 'Next.js']
                }
            })
        }

    } catch (error: any) {
        console.error('Sync error:', error)
        return NextResponse.json({
            error: error.message,
            success: false
        }, { status: 500 })
    }
}
