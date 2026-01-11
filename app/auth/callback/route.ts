import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { githubApp } from '@/lib/github'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-service-key'

const supabase = createClient(supabaseUrl, serviceRoleKey)

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const role = searchParams.get('role') || 'contributor'

  if (code) {
    try {
      // Exchange code for session
      const { data, error } = await supabase.auth.exchangeCodeForSession(code)
      
      if (error) {
        console.error('Auth callback error:', error)
        return NextResponse.redirect(`${origin}/auth/error?message=${encodeURIComponent(error.message)}`)
      }

      if (data.user) {
        // Get GitHub user data
        const githubToken = data.session?.provider_token
        if (githubToken) {
          try {
            // Analyze GitHub profile
            const profileAnalysis = await githubApp.analyzeGitHubProfile(data.user.user_metadata.user_name)
            
            // Create or update user profile
            const { error: profileError } = await supabase
              .from('users')
              .upsert({
                id: data.user.id,
                github_id: data.user.user_metadata.provider_id,
                github_username: data.user.user_metadata.user_name,
                email: data.user.email,
                name: data.user.user_metadata.full_name,
                avatar_url: data.user.user_metadata.avatar_url,
                role: role as 'maintainer' | 'contributor',
                skill_level: profileAnalysis.skillLevel,
                primary_languages: profileAnalysis.primaryLanguages,
                frameworks: profileAnalysis.frameworks,
                total_xp: 0,
                level: 1,
                current_streak: 0,
                best_streak: 0,
                total_prs: 0,
                total_issues: 0,
                experience_areas: [],
                settings: {},
                last_active_at: new Date().toISOString()
              }, {
                onConflict: 'id'
              })

            if (profileError) {
              console.error('Profile creation error:', profileError)
            }
          } catch (profileError) {
            console.error('GitHub profile analysis error:', profileError)
          }
        }

        // Redirect based on role
        if (role === 'maintainer') {
          return NextResponse.redirect(`${origin}/maintainer/onboarding`)
        } else {
          return NextResponse.redirect(`${origin}/contributor/onboarding`)
        }
      }
    } catch (error) {
      console.error('Callback processing error:', error)
      return NextResponse.redirect(`${origin}/auth/error?message=${encodeURIComponent('Authentication failed')}`)
    }
  }

  // Fallback redirect
  return NextResponse.redirect(`${origin}/auth/signin`)
}