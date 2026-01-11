import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { githubApp } from '@/lib/github'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
const supabase = createClient(supabaseUrl, serviceRoleKey)

export async function POST(request: NextRequest) {
    try {
        const { userId, username } = await request.json()

        if (!userId || !username) {
            return NextResponse.json({ error: 'Missing parameters' }, { status: 400 })
        }

        // 1. Analyze GitHub Profile
        console.log(`Analyzing GitHub profile for ${username}...`)
        const analysis = await githubApp.analyzeGitHubProfile(username)

        // 2. Update Database
        const { error } = await supabase
            .from('users')
            .update({
                skill_level: analysis.skillLevel,
                primary_languages: analysis.primaryLanguages,
                frameworks: analysis.frameworks,
                total_xp: 0, // Reset or calculate based on stats if needed
                experience_areas: [],
                metadata: {
                    ...analysis.stats,
                    last_analyzed: new Date().toISOString()
                }
            })
            .eq('id', userId)

        if (error) {
            console.error('Database update error:', error)
            return NextResponse.json({ error: error.message }, { status: 500 })
        }

        return NextResponse.json({
            success: true,
            data: analysis
        })

    } catch (error: any) {
        console.error('Sync error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
