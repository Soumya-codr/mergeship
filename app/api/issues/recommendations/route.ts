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

        // Fetch issues from each active repo
        const allIssues: any[] = []

        for (const repoName of topRepos) {
            try {
                // First try: Search for labeled issues
                let query = `repo:${repoName} state:open `

                if (skillLevel === 'BEGINNER') {
                    query += 'label:good-first-issue '
                } else {
                    query += 'label:help-wanted '
                }

                let searchUrl = `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&sort=updated&per_page=3`

                let response = await fetch(searchUrl, {
                    headers: {
                        'Accept': 'application/vnd.github.v3+json',
                        'User-Agent': 'MergeShip-App'
                    }
                })

                let data = await response.json()

                // If no labeled issues found, fallback to any open issues
                if (!data.items || data.items.length === 0) {
                    console.log(`No labeled issues in ${repoName}, fetching any open issues`)
                    query = `repo:${repoName} state:open is:issue`
                    searchUrl = `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&sort=updated&per_page=3`

                    response = await fetch(searchUrl, {
                        headers: {
                            'Accept': 'application/vnd.github.v3+json',
                            'User-Agent': 'MergeShip-App'
                        }
                    })
                    data = await response.json()
                }

                if (data.items && data.items.length > 0) {
                    allIssues.push(...data.items)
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
            assignees: item.assignees?.length || 0
        }))

        // Sort by most recently updated
        issues.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())

        return NextResponse.json({
            success: true,
            issues: issues.slice(0, 10), // Top 10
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
