import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { languages = [], skillLevel = 'BEGINNER' } = body

        // GitHub Search API query
        let query = 'state:open '

        // Add labels based on skill level
        if (skillLevel === 'BEGINNER') {
            query += 'label:good-first-issue '
        } else {
            query += 'label:help-wanted '
        }

        // Add language filter (prioritize first language)
        if (languages.length > 0) {
            query += `language:${languages[0]} `
        }

        // Sort by recently updated
        query += 'sort:updated'

        // Fetch from GitHub Search API (no auth required for public data)
        const searchUrl = `https://api.github.com/search/issues?q=${encodeURIComponent(query)}&per_page=10`

        const response = await fetch(searchUrl, {
            headers: {
                'Accept': 'application/vnd.github.v3+json',
                'User-Agent': 'MergeShip-App'
            }
        })

        if (!response.ok) {
            throw new Error(`GitHub API error: ${response.status}`)
        }

        const data = await response.json()

        // Format issues for frontend
        const issues = data.items?.map((item: any) => ({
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
        })) || []

        return NextResponse.json({
            success: true,
            issues,
            total: data.total_count || 0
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
