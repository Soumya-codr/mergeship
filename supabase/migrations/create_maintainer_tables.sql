-- Maintainer Side Database Schema
-- This migration creates all tables needed for maintainer functionality

-- ============================================
-- MAINTAINERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS maintainers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  github_username TEXT NOT NULL,
  github_id TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  email TEXT,
  bio TEXT,
  total_repos INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ============================================
-- REPOSITORIES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS repositories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  maintainer_id UUID REFERENCES maintainers(id) ON DELETE CASCADE,
  github_repo_id TEXT UNIQUE NOT NULL,
  repo_name TEXT NOT NULL,
  repo_owner TEXT NOT NULL,
  full_name TEXT NOT NULL, -- owner/repo format
  description TEXT,
  stars INTEGER DEFAULT 0,
  forks INTEGER DEFAULT 0,
  watchers INTEGER DEFAULT 0,
  open_issues INTEGER DEFAULT 0,
  primary_language TEXT,
  topics TEXT[],
  homepage_url TEXT,
  default_branch TEXT DEFAULT 'main',
  is_active BOOLEAN DEFAULT true,
  is_private BOOLEAN DEFAULT false,
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- REPOSITORY SETTINGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS repository_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  repo_id UUID REFERENCES repositories(id) ON DELETE CASCADE UNIQUE,
  auto_recommend_issues BOOLEAN DEFAULT true,
  contribution_guidelines TEXT,
  preferred_labels TEXT[] DEFAULT ARRAY['good first issue', 'help wanted'],
  difficulty_levels JSONB DEFAULT '{"easy": [], "medium": [], "hard": []}'::jsonb,
  welcome_message TEXT,
  min_contributor_level TEXT DEFAULT 'beginner', -- beginner, intermediate, advanced
  require_approval BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ISSUES TABLE (Enhanced for maintainer side)
-- ============================================
CREATE TABLE IF NOT EXISTS issues (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  repo_id UUID REFERENCES repositories(id) ON DELETE CASCADE,
  github_issue_id INTEGER NOT NULL,
  issue_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  difficulty TEXT, -- easy, medium, hard
  labels TEXT[],
  status TEXT DEFAULT 'open', -- open, assigned, in_progress, completed, closed
  assigned_to UUID REFERENCES contributors(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ,
  created_by TEXT, -- GitHub username of creator
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  closed_at TIMESTAMPTZ,
  UNIQUE(repo_id, github_issue_id)
);

-- ============================================
-- CONTRIBUTOR APPLICATIONS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS contributor_applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contributor_id UUID REFERENCES contributors(id) ON DELETE CASCADE,
  issue_id UUID REFERENCES issues(id) ON DELETE CASCADE,
  repo_id UUID REFERENCES repositories(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending', -- pending, approved, rejected, withdrawn
  message TEXT,
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES maintainers(id) ON DELETE SET NULL,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(contributor_id, issue_id)
);

-- ============================================
-- REPOSITORY ACTIVITY LOG TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS repository_activity (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  repo_id UUID REFERENCES repositories(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL, -- issue_created, pr_opened, pr_merged, contributor_joined, etc.
  actor_id UUID, -- Can be contributor or maintainer
  actor_type TEXT, -- contributor or maintainer
  issue_id UUID REFERENCES issues(id) ON DELETE SET NULL,
  metadata JSONB, -- Additional data specific to activity type
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- REPOSITORY ANALYTICS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS repository_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  repo_id UUID REFERENCES repositories(id) ON DELETE CASCADE,
  analytics_date DATE NOT NULL,
  new_issues INTEGER DEFAULT 0,
  closed_issues INTEGER DEFAULT 0,
  new_contributors INTEGER DEFAULT 0,
  active_contributors INTEGER DEFAULT 0,
  prs_opened INTEGER DEFAULT 0,
  prs_merged INTEGER DEFAULT 0,
  avg_issue_resolution_time INTEGER, -- in hours
  contributor_retention_rate DECIMAL(5,2), -- percentage
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(repo_id, analytics_date)
);

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

-- Maintainers indexes
CREATE INDEX IF NOT EXISTS idx_maintainers_user_id ON maintainers(user_id);
CREATE INDEX IF NOT EXISTS idx_maintainers_github_id ON maintainers(github_id);
CREATE INDEX IF NOT EXISTS idx_maintainers_github_username ON maintainers(github_username);

-- Repositories indexes
CREATE INDEX IF NOT EXISTS idx_repositories_maintainer_id ON repositories(maintainer_id);
CREATE INDEX IF NOT EXISTS idx_repositories_github_repo_id ON repositories(github_repo_id);
CREATE INDEX IF NOT EXISTS idx_repositories_full_name ON repositories(full_name);
CREATE INDEX IF NOT EXISTS idx_repositories_is_active ON repositories(is_active);
CREATE INDEX IF NOT EXISTS idx_repositories_primary_language ON repositories(primary_language);

-- Issues indexes
CREATE INDEX IF NOT EXISTS idx_issues_repo_id ON issues(repo_id);
CREATE INDEX IF NOT EXISTS idx_issues_status ON issues(status);
CREATE INDEX IF NOT EXISTS idx_issues_assigned_to ON issues(assigned_to);
CREATE INDEX IF NOT EXISTS idx_issues_difficulty ON issues(difficulty);
CREATE INDEX IF NOT EXISTS idx_issues_github_issue_id ON issues(github_issue_id);

-- Contributor applications indexes
CREATE INDEX IF NOT EXISTS idx_applications_contributor_id ON contributor_applications(contributor_id);
CREATE INDEX IF NOT EXISTS idx_applications_issue_id ON contributor_applications(issue_id);
CREATE INDEX IF NOT EXISTS idx_applications_repo_id ON contributor_applications(repo_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON contributor_applications(status);

-- Activity log indexes
CREATE INDEX IF NOT EXISTS idx_activity_repo_id ON repository_activity(repo_id);
CREATE INDEX IF NOT EXISTS idx_activity_type ON repository_activity(activity_type);
CREATE INDEX IF NOT EXISTS idx_activity_created_at ON repository_activity(created_at);

-- Analytics indexes
CREATE INDEX IF NOT EXISTS idx_analytics_repo_id ON repository_analytics(repo_id);
CREATE INDEX IF NOT EXISTS idx_analytics_date ON repository_analytics(analytics_date);

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================

-- Enable RLS
ALTER TABLE maintainers ENABLE ROW LEVEL SECURITY;
ALTER TABLE repositories ENABLE ROW LEVEL SECURITY;
ALTER TABLE repository_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE contributor_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE repository_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE repository_analytics ENABLE ROW LEVEL SECURITY;

-- Maintainers policies
CREATE POLICY "Maintainers can view their own data"
  ON maintainers FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Maintainers can update their own data"
  ON maintainers FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their maintainer profile"
  ON maintainers FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Repositories policies
CREATE POLICY "Maintainers can view their repositories"
  ON repositories FOR SELECT
  USING (
    maintainer_id IN (
      SELECT id FROM maintainers WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Maintainers can insert their repositories"
  ON repositories FOR INSERT
  WITH CHECK (
    maintainer_id IN (
      SELECT id FROM maintainers WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Maintainers can update their repositories"
  ON repositories FOR UPDATE
  USING (
    maintainer_id IN (
      SELECT id FROM maintainers WHERE user_id = auth.uid()
    )
  );

-- Public read access for active repositories (for contributors to browse)
CREATE POLICY "Anyone can view active repositories"
  ON repositories FOR SELECT
  USING (is_active = true);

-- Repository settings policies
CREATE POLICY "Maintainers can manage their repository settings"
  ON repository_settings FOR ALL
  USING (
    repo_id IN (
      SELECT id FROM repositories WHERE maintainer_id IN (
        SELECT id FROM maintainers WHERE user_id = auth.uid()
      )
    )
  );

-- Issues policies
CREATE POLICY "Anyone can view issues in active repositories"
  ON issues FOR SELECT
  USING (
    repo_id IN (
      SELECT id FROM repositories WHERE is_active = true
    )
  );

CREATE POLICY "Maintainers can manage issues in their repositories"
  ON issues FOR ALL
  USING (
    repo_id IN (
      SELECT id FROM repositories WHERE maintainer_id IN (
        SELECT id FROM maintainers WHERE user_id = auth.uid()
      )
    )
  );

-- Contributor applications policies
CREATE POLICY "Contributors can view their own applications"
  ON contributor_applications FOR SELECT
  USING (
    contributor_id IN (
      SELECT id FROM contributors WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Maintainers can view applications for their repositories"
  ON contributor_applications FOR SELECT
  USING (
    repo_id IN (
      SELECT id FROM repositories WHERE maintainer_id IN (
        SELECT id FROM maintainers WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Maintainers can update applications for their repositories"
  ON contributor_applications FOR UPDATE
  USING (
    repo_id IN (
      SELECT id FROM repositories WHERE maintainer_id IN (
        SELECT id FROM maintainers WHERE user_id = auth.uid()
      )
    )
  );

-- Activity log policies (read-only for most users)
CREATE POLICY "Anyone can view repository activity"
  ON repository_activity FOR SELECT
  USING (true);

-- Analytics policies
CREATE POLICY "Anyone can view repository analytics"
  ON repository_analytics FOR SELECT
  USING (true);

CREATE POLICY "System can insert analytics"
  ON repository_analytics FOR INSERT
  WITH CHECK (true);

-- ============================================
-- FUNCTIONS & TRIGGERS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all tables
CREATE TRIGGER update_maintainers_updated_at BEFORE UPDATE ON maintainers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_repositories_updated_at BEFORE UPDATE ON repositories
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_repository_settings_updated_at BEFORE UPDATE ON repository_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_issues_updated_at BEFORE UPDATE ON issues
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_applications_updated_at BEFORE UPDATE ON contributor_applications
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update maintainer's total_repos count
CREATE OR REPLACE FUNCTION update_maintainer_repo_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE maintainers
  SET total_repos = (
    SELECT COUNT(*) FROM repositories WHERE maintainer_id = NEW.maintainer_id
  )
  WHERE id = NEW.maintainer_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_repo_count_on_insert AFTER INSERT ON repositories
  FOR EACH ROW EXECUTE FUNCTION update_maintainer_repo_count();

CREATE TRIGGER update_repo_count_on_delete AFTER DELETE ON repositories
  FOR EACH ROW EXECUTE FUNCTION update_maintainer_repo_count();
