// TypeScript types for Maintainer side database tables

export interface Maintainer {
    id: string;
    user_id: string;
    github_username: string;
    github_id: string;
    avatar_url?: string;
    email?: string;
    bio?: string;
    total_repos: number;
    created_at: string;
    updated_at: string;
}

export interface Repository {
    id: string;
    maintainer_id: string;
    github_repo_id: string;
    repo_name: string;
    repo_owner: string;
    full_name: string; // owner/repo
    description?: string;
    stars: number;
    forks: number;
    watchers: number;
    open_issues: number;
    primary_language?: string;
    topics: string[];
    homepage_url?: string;
    default_branch: string;
    is_active: boolean;
    is_private: boolean;
    last_synced_at?: string;
    created_at: string;
    updated_at: string;
}

export interface RepositorySettings {
    id: string;
    repo_id: string;
    auto_recommend_issues: boolean;
    contribution_guidelines?: string;
    preferred_labels: string[];
    difficulty_levels: {
        easy: string[];
        medium: string[];
        hard: string[];
    };
    welcome_message?: string;
    min_contributor_level: 'beginner' | 'intermediate' | 'advanced';
    require_approval: boolean;
    created_at: string;
    updated_at: string;
}

export interface Issue {
    id: string;
    repo_id: string;
    github_issue_id: number;
    issue_number: number;
    title: string;
    description?: string;
    difficulty?: 'easy' | 'medium' | 'hard';
    labels: string[];
    status: 'open' | 'assigned' | 'in_progress' | 'completed' | 'closed';
    assigned_to?: string;
    assigned_at?: string;
    created_by?: string;
    created_at: string;
    updated_at: string;
    closed_at?: string;
}

export interface ContributorApplication {
    id: string;
    contributor_id: string;
    issue_id: string;
    repo_id: string;
    status: 'pending' | 'approved' | 'rejected' | 'withdrawn';
    message?: string;
    reviewed_at?: string;
    reviewed_by?: string;
    rejection_reason?: string;
    created_at: string;
    updated_at: string;
}

export interface RepositoryActivity {
    id: string;
    repo_id: string;
    activity_type: 'issue_created' | 'pr_opened' | 'pr_merged' | 'contributor_joined' | 'issue_assigned' | 'issue_completed';
    actor_id?: string;
    actor_type?: 'contributor' | 'maintainer';
    issue_id?: string;
    metadata?: Record<string, any>;
    created_at: string;
}

export interface RepositoryAnalytics {
    id: string;
    repo_id: string;
    analytics_date: string;
    new_issues: number;
    closed_issues: number;
    new_contributors: number;
    active_contributors: number;
    prs_opened: number;
    prs_merged: number;
    avg_issue_resolution_time?: number; // in hours
    contributor_retention_rate?: number; // percentage
    created_at: string;
}

// Extended types with relations
export interface RepositoryWithSettings extends Repository {
    settings?: RepositorySettings;
}

export interface RepositoryWithStats extends Repository {
    total_contributors?: number;
    pending_applications?: number;
    health_score?: number;
}

export interface IssueWithRepository extends Issue {
    repository?: Repository;
}

export interface ApplicationWithDetails extends ContributorApplication {
    contributor?: {
        id: string;
        github_username: string;
        avatar_url?: string;
        skills?: string[];
    };
    issue?: Issue;
    repository?: Repository;
}

// Dashboard data types
export interface DashboardStats {
    total_repos: number;
    active_contributors: number;
    open_issues: number;
    pending_prs: number;
    pending_applications: number;
}

export interface RecentActivity {
    id: string;
    type: string;
    message: string;
    timestamp: string;
    actor?: {
        username: string;
        avatar_url?: string;
    };
    repository?: {
        name: string;
        full_name: string;
    };
}

// Form types
export interface RepositoryOnboardingData {
    selectedRepos: string[]; // GitHub repo IDs
    settings: {
        [repoId: string]: Partial<RepositorySettings>;
    };
}

export interface IssueTaggingData {
    issueId: string;
    difficulty?: 'easy' | 'medium' | 'hard';
    labels: string[];
}
