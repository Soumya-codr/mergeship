export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          github_installation_id: number
          github_id: number
          login: string
          name: string | null
          type: 'Organization' | 'User'
          avatar_url: string | null
          plan_type: string
          webhook_secret: string
          settings: Record<string, any>
          permissions: Record<string, any>
          repository_selection: 'all' | 'selected'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          github_installation_id: number
          github_id: number
          login: string
          name?: string | null
          type: 'Organization' | 'User'
          avatar_url?: string | null
          plan_type?: string
          webhook_secret: string
          settings?: Record<string, any>
          permissions: Record<string, any>
          repository_selection: 'all' | 'selected'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          github_installation_id?: number
          github_id?: number
          login?: string
          name?: string | null
          type?: 'Organization' | 'User'
          avatar_url?: string | null
          plan_type?: string
          webhook_secret?: string
          settings?: Record<string, any>
          permissions?: Record<string, any>
          repository_selection?: 'all' | 'selected'
          created_at?: string
          updated_at?: string
        }
      }
      repositories: {
        Row: {
          id: string
          org_id: string
          github_id: number
          name: string
          full_name: string
          private: boolean
          default_branch: string
          language: string | null
          stargazers_count: number
          forks_count: number
          open_issues_count: number
          has_issues: boolean
          has_projects: boolean
          has_wiki: boolean
          is_active: boolean
          webhook_configured: boolean
          last_synced_at: string | null
          sync_status: 'pending' | 'syncing' | 'completed' | 'failed'
          analysis_status: 'pending' | 'analyzing' | 'completed' | 'failed'
          last_analyzed_at: string | null
          settings: Record<string, any>
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          org_id: string
          github_id: number
          name: string
          full_name: string
          private?: boolean
          default_branch?: string
          language?: string | null
          stargazers_count?: number
          forks_count?: number
          open_issues_count?: number
          has_issues?: boolean
          has_projects?: boolean
          has_wiki?: boolean
          is_active?: boolean
          webhook_configured?: boolean
          last_synced_at?: string | null
          sync_status?: 'pending' | 'syncing' | 'completed' | 'failed'
          analysis_status?: 'pending' | 'analyzing' | 'completed' | 'failed'
          last_analyzed_at?: string | null
          settings?: Record<string, any>
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          org_id?: string
          github_id?: number
          name?: string
          full_name?: string
          private?: boolean
          default_branch?: string
          language?: string | null
          stargazers_count?: number
          forks_count?: number
          open_issues_count?: number
          has_issues?: boolean
          has_projects?: boolean
          has_wiki?: boolean
          is_active?: boolean
          webhook_configured?: boolean
          last_synced_at?: string | null
          sync_status?: 'pending' | 'syncing' | 'completed' | 'failed'
          analysis_status?: 'pending' | 'analyzing' | 'completed' | 'failed'
          last_analyzed_at?: string | null
          settings?: Record<string, any>
          created_at?: string
          updated_at?: string
        }
      }
      users: {
        Row: {
          id: string
          github_id: number
          github_username: string
          email: string | null
          name: string | null
          avatar_url: string | null
          role: 'maintainer' | 'contributor' | 'both'
          skill_level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'
          total_xp: number
          level: number
          current_streak: number
          best_streak: number
          total_prs: number
          total_issues: number
          primary_languages: string[]
          frameworks: string[]
          experience_areas: string[]
          settings: Record<string, any>
          last_active_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          github_id: number
          github_username: string
          email?: string | null
          name?: string | null
          avatar_url?: string | null
          role: 'maintainer' | 'contributor' | 'both'
          skill_level?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'
          total_xp?: number
          level?: number
          current_streak?: number
          best_streak?: number
          total_prs?: number
          total_issues?: number
          primary_languages?: string[]
          frameworks?: string[]
          experience_areas?: string[]
          settings?: Record<string, any>
          last_active_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          github_id?: number
          github_username?: string
          email?: string | null
          name?: string | null
          avatar_url?: string | null
          role?: 'maintainer' | 'contributor' | 'both'
          skill_level?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'
          total_xp?: number
          level?: number
          current_streak?: number
          best_streak?: number
          total_prs?: number
          total_issues?: number
          primary_languages?: string[]
          frameworks?: string[]
          experience_areas?: string[]
          settings?: Record<string, any>
          last_active_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      issues: {
        Row: {
          id: string
          repo_id: string
          github_id: number
          number: number
          title: string
          body: string | null
          state: 'open' | 'closed'
          labels: string[]
          assignees: string[]
          author: string
          author_github_id: number
          difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT'
          estimated_hours: number | null
          xp_reward: number
          required_skills: string[]
          priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
          triage_status: 'PENDING' | 'TRIAGED' | 'IN_PROGRESS' | 'COMPLETED'
          assigned_to: string | null
          metadata: Record<string, any>
          created_at: string
          updated_at: string
          closed_at: string | null
        }
        Insert: {
          id?: string
          repo_id: string
          github_id: number
          number: number
          title: string
          body?: string | null
          state?: 'open' | 'closed'
          labels?: string[]
          assignees?: string[]
          author: string
          author_github_id: number
          difficulty?: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT'
          estimated_hours?: number | null
          xp_reward?: number
          required_skills?: string[]
          priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
          triage_status?: 'PENDING' | 'TRIAGED' | 'IN_PROGRESS' | 'COMPLETED'
          assigned_to?: string | null
          metadata?: Record<string, any>
          created_at?: string
          updated_at?: string
          closed_at?: string | null
        }
        Update: {
          id?: string
          repo_id?: string
          github_id?: number
          number?: number
          title?: string
          body?: string | null
          state?: 'open' | 'closed'
          labels?: string[]
          assignees?: string[]
          author?: string
          author_github_id?: number
          difficulty?: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT'
          estimated_hours?: number | null
          xp_reward?: number
          required_skills?: string[]
          priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
          triage_status?: 'PENDING' | 'TRIAGED' | 'IN_PROGRESS' | 'COMPLETED'
          assigned_to?: string | null
          metadata?: Record<string, any>
          created_at?: string
          updated_at?: string
          closed_at?: string | null
        }
      }
      community_groups: {
        Row: {
          id: string
          name: string
          description: string
          type: 'SKILL_BASED' | 'LANGUAGE_SPECIFIC' | 'SPECIAL_INTEREST'
          skill_level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT' | null
          language: string | null
          max_members: number
          current_members: number
          is_active: boolean
          settings: Record<string, any>
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description: string
          type: 'SKILL_BASED' | 'LANGUAGE_SPECIFIC' | 'SPECIAL_INTEREST'
          skill_level?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT' | null
          language?: string | null
          max_members?: number
          current_members?: number
          is_active?: boolean
          settings?: Record<string, any>
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string
          type?: 'SKILL_BASED' | 'LANGUAGE_SPECIFIC' | 'SPECIAL_INTEREST'
          skill_level?: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT' | null
          language?: string | null
          max_members?: number
          current_members?: number
          is_active?: boolean
          settings?: Record<string, any>
          created_at?: string
          updated_at?: string
        }
      }
      achievements: {
        Row: {
          id: string
          user_id: string
          achievement_type: string
          achievement_name: string
          description: string
          icon: string
          xp_reward: number
          unlocked_at: string
          metadata: Record<string, any>
        }
        Insert: {
          id?: string
          user_id: string
          achievement_type: string
          achievement_name: string
          description: string
          icon: string
          xp_reward: number
          unlocked_at?: string
          metadata?: Record<string, any>
        }
        Update: {
          id?: string
          user_id?: string
          achievement_type?: string
          achievement_name?: string
          description?: string
          icon?: string
          xp_reward?: number
          unlocked_at?: string
          metadata?: Record<string, any>
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}