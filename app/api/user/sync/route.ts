import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { fetchGitHubStats, fetchDetailedGitHubStats } from '@/lib/github-graphql-enhanced'

// Force dynamic rendering for this API route
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
    try {
        const { userId, username, accessToken, mode = 'basic' } = await request.json()

        if (!userId || !username) {
            return NextResponse.json({ error: 'Missing parameters' }, { status: 400 })
        }

        // Create server-side Supabase client (safe in API routes - no localStorage conflict)
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
        const supabase = createClient(supabaseUrl, serviceRoleKey, {
            auth: {
                persistSession: false,
                autoRefreshToken: false
            }
        })

        console.log('🚀 SYNC API CALLED')
        console.log('User ID:', userId)
        console.log('Username:', username)
        console.log('Access Token present:', !!accessToken)
        console.log('Mode:', mode)

        try {
            // Dynamically import GitHub manager to avoid build-time issues
            const { GitHubAppManager } = await import('@/lib/github')

            // Fetch real GitHub profile data (REST API)
            const githubManager = new GitHubAppManager()
            const profileAnalysis = await githubManager.analyzeGitHubProfile(username, accessToken)

            // Fetch contribution stats (GraphQL API) - supports basic and detailed modes
            let contributionStats: any = {
                totalPRs: 0,
                totalIssues: 0,
                currentStreak: 0,
                bestStreak: 0
            }
            let detailedStats: any = null

            if (accessToken) {
                try {
                    console.log(`Fetching GitHub stats via GraphQL (${mode} mode) for:`, username)

                    if (mode === 'detailed') {
                        // Fetch detailed stats with progress tracking
                        detailedStats = await fetchDetailedGitHubStats(username, accessToken, (progress) => {
                            console.log(`Progress: ${progress.stage} - ${progress.percentage}% - ${progress.message}`)
                        })
                        contributionStats = {
                            totalPRs: detailedStats.totalPRs,
                            totalIssues: detailedStats.totalIssues,
                            currentStreak: detailedStats.currentStreak,
                            bestStreak: detailedStats.bestStreak
                        }
                        console.log('Detailed GraphQL stats:', detailedStats)
                    } else {
                        // Fetch basic stats
                        contributionStats = await fetchGitHubStats(username, accessToken)
                        console.log('Basic GraphQL stats:', contributionStats)
                    }
                } catch (graphqlError) {
                    console.error('GraphQL fetch error (continuing with zeros):', graphqlError)
                    // Continue with zeros - not critical
                }
            } else {
                console.warn('No access token provided - skipping GraphQL stats')
            }

            // Update database with combined data
            const updateData = {
                skill_level: profileAnalysis.skillLevel,
                primary_languages: profileAnalysis.primaryLanguages,
                frameworks: profileAnalysis.frameworks,
                total_xp: Math.max(100, profileAnalysis.stats.totalStars * 10),
                total_prs: contributionStats.totalPRs || 0,
                total_issues: contributionStats.totalIssues || 0,
                current_streak: contributionStats.currentStreak || 0,
                best_streak: contributionStats.bestStreak || 0,
                experience_areas: profileAnalysis.primaryLanguages.map((lang: string) => lang.toLowerCase()),
                settings: {
                    last_analyzed: new Date().toISOString(),
                    sync_method: accessToken ? (mode === 'detailed' ? 'rest_and_graphql_detailed' : 'rest_and_graphql_basic') : 'rest_only',
                    github_stats: profileAnalysis.stats
                }
            }

            // Add detailed stats if available
            if (detailedStats) {
                (updateData.settings as any) = {
                    ...updateData.settings,
                    detailed_stats: {
                        contributionsByRepo: detailedStats.contributionsByRepo,
                        languageContributions: detailedStats.languageContributions,
                        recentActivity: detailedStats.recentActivity,
                        advancedProfile: detailedStats.advancedProfile
                    },
                    recent_activity: detailedStats.recentActivity // Store for ActivityFeed component
                }
            }

            const { error } = await supabase
                .from('users')
                .update(updateData)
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
                    contributions: contributionStats,
                    ...(detailedStats && { detailedStats })
                }
            })

        } catch (githubError: any) {
            // Log detailed error information
            console.error('=== GitHub API Failure ===')
            console.error('Error name:', githubError.name)
            console.error('Error message:', githubError.message)
            console.error('Error stack:', githubError.stack)
            console.error('Full error:', JSON.stringify(githubError, null, 2))
            console.error('Access token present:', !!accessToken)
            console.error('Username:', username)
            console.error('========================')

            // Fallback to basic data if GitHub API fails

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
