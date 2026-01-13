import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { languages = [], skillLevel = 'BEGINNER', activeRepos = [] } = body

        // If no active repos, return empty
        if (activeRepos.length === 0) {
            return NextResponse.json({
                success: true,
                issues: [],
                total: 0,
                message: 'No active repositories found. Contribute to repos to see recommendations!'
            })
        }

        // Limit to top 5 most active repos
        const topRepos = activeRepos.slice(0, 5)

        // Keywords that suggest beginner-friendly issues
        const beginnerKeywords = ['typo', 'documentation', 'docs', 'readme', 'comment', 'fix typo', 'update', 'add example', 'simple', 'easy', 'beginner', 'first', 'help wanted', 'good first']
        const intermediateKeywords = ['refactor', 'optimize', 'improve', 'enhance', 'feature', 'implement']

        // Function to score issue based on beginner-friendliness
        const scoreIssue = (issue: any): number => {
            let score = 0
            const title = issue.title.toLowerCase()
            const body = (issue.body || '').toLowerCase()

            // Check for beginner keywords in title/body
            if (skillLevel === 'BEGINNER') {
                beginnerKeywords.forEach(keyword => {
                    if (title.includes(keyword) || body.includes(keyword)) {
                        score += 10
                    }
                })
            } else {
                intermediateKeywords.forEach(keyword => {
                    if (title.includes(keyword) || body.includes(keyword)) {
                        score += 10
                    }
                })
            }

            // Check labels (bonus points)
            issue.labels.forEach((label: any) => {
                const labelName = label.name.toLowerCase()
                if (labelName.includes('good first issue') || labelName.includes('good-first-issue')) {
                    score += 20
                }
                if (labelName.includes('help wanted') || labelName.includes('beginner')) {
                    score += 15
                }
                if (labelName.includes('documentation') || labelName.includes('docs')) {
                    score += 8
                }
            })

            // Fewer comments = likely easier (less discussion needed)
            if (issue.comments < 3) score += 10
            else if (issue.comments < 8) score += 5

            // No assignees = available
            if (issue.assignees.length === 0) score += 10

            // Recent issues (more likely to be relevant)
            const daysSinceCreated = (Date.now() - new Date(issue.created_at).getTime()) / (1000 * 60 * 60 * 24)
            if (daysSinceCreated < 7) score += 5
            else if (daysSinceCreated < 30) score += 3

            return score
        }

        // Fetch issues from each active repo
        const allIssues: any[] = []

        for (const repoName of topRepos) {
            try {
                // Fetch ALL open issues (no label filter)
                const query = `repo:${repoName} state:open is:issue`
                const searchUrl = `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&sort=updated&per_page=20`

                const response = await fetch(searchUrl, {
                    headers: {
                        'Accept': 'application/vnd.github.v3+json',
                        'User-Agent': 'MergeShip-App'
                    }
                })

                const data = await response.json()

                if (data.items && data.items.length > 0) {
                    // Score each issue
                    const scoredIssues = data.items.map((item: any) => ({
                        ...item,
                        score: scoreIssue(item)
                    }))

                    // Sort by score and take top 3 from this repo
                    scoredIssues.sort((a: any, b: any) => b.score - a.score)
                    allIssues.push(...scoredIssues.slice(0, 3))
                }
            } catch (repoError) {
                console.error(`Error fetching issues for ${repoName}:`, repoError)
                // Continue with other repos
            }
        }

        // Format issues for frontend
        const issues = allIssues.map((item: any) => ({
            id: item.id,
            title: item.title,
            url: item.html_url,
            repoName: item.repository_url.split('/').slice(-2).join('/'),
            labels: item.labels.map((label: any) => label.name),
            description: item.body?.substring(0, 150) || 'No description provided',
            createdAt: item.created_at,
            updatedAt: item.updated_at,
            comments: item.comments,
            assignees: item.assignees?.length || 0,
            score: item.score // Include score for debugging
        }))

        // Sort by score (highest first)
        issues.sort((a, b) => b.score - a.score)

        return NextResponse.json({
            success: true,
            issues: issues.slice(0, 10), // Top 10 best matches
            total: issues.length
        })

    } catch (error: any) {
        console.error('Recommendations API error:', error)
        return NextResponse.json({
            success: false,
            error: error.message,
            issues: []
        }, { status: 500 })
    }
}
