-- GitHub Organization Authentication Schema Updates
-- Run this to add GitHub App installation support

-- Add GitHub App installation columns to organizations table
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS installation_id BIGINT;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS access_token TEXT;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS token_expires_at TIMESTAMPTZ;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS connected BOOLEAN DEFAULT false;
ALTER TABLE organizations ADD COLUMN IF NOT EXISTS app_installed_at TIMESTAMPTZ;

-- Create index for faster installation lookups
CREATE INDEX IF NOT EXISTS idx_organizations_installation ON organizations(installation_id);

-- Create table for GitHub App installations
CREATE TABLE IF NOT EXISTS github_installations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  installation_id BIGINT UNIQUE NOT NULL,
  account_login TEXT NOT NULL,
  account_id BIGINT NOT NULL,
  account_type TEXT NOT NULL, -- 'Organization' or 'User'
  access_token TEXT,
  token_expires_at TIMESTAMPTZ,
  permissions JSONB,
  repository_selection TEXT, -- 'all' or 'selected'
  suspended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster installation lookups
CREATE INDEX IF NOT EXISTS idx_github_installations_installation_id ON github_installations(installation_id);
CREATE INDEX IF NOT EXISTS idx_github_installations_account_login ON github_installations(account_login);

-- Enable RLS on github_installations
ALTER TABLE github_installations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view installations for their organizations
CREATE POLICY github_installations_select_policy ON github_installations
  FOR SELECT
  USING (
    account_login IN (
      SELECT login FROM organizations WHERE id IN (
        SELECT organization_id FROM organization_members WHERE user_id = auth.uid()
      )
    )
  );

-- Policy: Only service role can insert/update installations
CREATE POLICY github_installations_insert_policy ON github_installations
  FOR INSERT
  WITH CHECK (auth.role() = 'service_role');

CREATE POLICY github_installations_update_policy ON github_installations
  FOR UPDATE
  USING (auth.role() = 'service_role');

-- Add webhook events tracking table
CREATE TABLE IF NOT EXISTS github_webhook_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  installation_id BIGINT,
  event_type TEXT NOT NULL,
  action TEXT,
  payload JSONB NOT NULL,
  processed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_webhook_events_installation ON github_webhook_events(installation_id);
CREATE INDEX IF NOT EXISTS idx_webhook_events_processed ON github_webhook_events(processed);
CREATE INDEX IF NOT EXISTS idx_webhook_events_created_at ON github_webhook_events(created_at);

-- Enable RLS on webhook events
ALTER TABLE github_webhook_events ENABLE ROW LEVEL SECURITY;

-- Policy: Only service role can access webhook events
CREATE POLICY github_webhook_events_policy ON github_webhook_events
  FOR ALL
  USING (auth.role() = 'service_role');
