import { NextRequest, NextResponse } from 'next/server'
import { mlEngine } from '@/lib/ml-recommendation-engine'

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { languages = [], skillLevel = 'BEGINNER', activeRepos = [] } = body

        console.log('🤖 ML-POWERED Recommendations API')
        console.log('📊 Active Repos:', activeRepos.length)
        console.log('🎯 Skill Level:', skillLevel)
        console.log('💻 Languages:', languages)

        // If no active repos, return empty
        if (activeRepos.length === 0) {
            return NextResponse.json({
                success: true,
                issues: [],
                total: 0,
                message: 'Contribute to repos first to get ML-powered recommendations!'
            })
        }

        // Initialize ML engine
        console.log('🧠 Loading ML model...')
        await mlEngine.initialize()
        console.log('✅ ML Engine ready!')

        // Limit to top 5 most active repos
        const topRepos = activeRepos.slice(0, 5)

        // Fetch issues from each active repo  
        const allIssues: any[] = []

        for (const repoName of topRepos) {
            try {
                console.log(`🔍 Scanning ${repoName}...`)

                const query = `repo:${repoName} state:open is:issue`
                const searchUrl = `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&sort=updated&per_page=30`

                const response = await fetch(searchUrl, {
                    headers: {
                        'Accept': 'application/vnd.github.v3+json',
                        'User-Agent': 'MergeShip-ML-Engine'
                    }
                })

                if (!response.ok) continue

                const data = await response.json()

                if (data.items && data.items.length > 0) {
                    allIssues.push(...data.items)
                    console.log(`   ✅ ${data.items.length} issues found`)
                }
            } catch (error) {
                console.error(`   ❌ Error: ${error}`)
            }
        }

        if (allIssues.length === 0) {
            return NextResponse.json({
                success: true,
                issues: [],
                total: 0,
                message: 'No open issues in your repos right now!'
            })
        }

        console.log(`\n🧠 ML ANALYSIS: ${allIssues.length} issues`)
        console.log('━'.repeat(50))

        // ML SCORING
        const scoredIssues = await Promise.all(
            allIssues.map(async (item: any) => {
                const mlScore = await mlEngine.scoreIssue(item, {
                    skillLevel,
                    languages,
                    contributedRepos: activeRepos
                })

                return {
                    id: item.id,
                    title: item.title,
                    url: item.html_url,
                    repoName: item.repository_url.split('/').slice(-2).join('/'),
                    labels: item.labels.map((l: any) => l.name),
                    description: item.body?.substring(0, 200) || 'No description',
                    createdAt: item.created_at,
                    updatedAt: item.updated_at,
                    comments: item.comments,
                    assignees: item.assignees?.length || 0,
                    mlScore
                }
            })
        )

        // Sort by ML score
        scoredIssues.sort((a, b) => b.mlScore - a.mlScore)

        console.log('\n🏆 TOP 5 ML RECOMMENDATIONS:')
        scoredIssues.slice(0, 5).forEach((issue, i) => {
            console.log(`${i + 1}. [Score: ${issue.mlScore.toFixed(1)}] ${issue.title.substring(0, 50)}...`)
        })
        console.log('━'.repeat(50))

        return NextResponse.json({
            success: true,
            issues: scoredIssues.slice(0, 10),
            total: scoredIssues.length,
            powered_by: '🤖 TensorFlow.js ML Engine'
        })

    } catch (error: any) {
        console.error('❌ ML API Error:', error)
        return NextResponse.json({
            success: false,
            error: error.message,
            issues: []
        }, { status: 500 })
    }
}
