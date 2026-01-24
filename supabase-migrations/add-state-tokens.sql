-- Run this SQL in your Supabase SQL Editor to add the new tables for state token authentication

-- GitHub Installations (tracks GitHub App installations)
CREATE TABLE IF NOT EXISTS github_installations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  installation_id BIGINT UNIQUE NOT NULL,
  account_login VARCHAR(255) NOT NULL,
  account_id BIGINT NOT NULL,
  account_type VARCHAR(20) NOT NULL,
  permissions JSONB NOT NULL,
  repository_selection VARCHAR(20) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Installation State Tokens (for maintaining user identity through GitHub OAuth)
CREATE TABLE IF NOT EXISTS installation_state_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token TEXT UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN DEFAULT false,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Organization Members (maintainers who have access to an organization)
CREATE TABLE IF NOT EXISTS organization_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL CHECK (role IN ('owner', 'maintainer', 'member')),
  added_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(organization_id, user_id)
);

-- Indexes for GitHub installations and state tokens
CREATE INDEX IF NOT EXISTS idx_github_installations_installation_id ON github_installations(installation_id);
CREATE INDEX IF NOT EXISTS idx_github_installations_account_id ON github_installations(account_id);

CREATE INDEX IF NOT EXISTS idx_installation_state_tokens_token ON installation_state_tokens(token);
CREATE INDEX IF NOT EXISTS idx_installation_state_tokens_user_id ON installation_state_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_installation_state_tokens_expires_at ON installation_state_tokens(expires_at);
CREATE INDEX IF NOT EXISTS idx_installation_state_tokens_used ON installation_state_tokens(used);

CREATE INDEX IF NOT EXISTS idx_organization_members_organization_id ON organization_members(organization_id);
CREATE INDEX IF NOT EXISTS idx_organization_members_user_id ON organization_members(user_id);

-- Function to clean up expired state tokens
CREATE OR REPLACE FUNCTION cleanup_expired_state_tokens()
RETURNS void AS $$
BEGIN
    DELETE FROM installation_state_tokens
    WHERE expires_at < NOW() OR (used = true AND used_at < NOW() - INTERVAL '1 hour');
END;
$$ language 'plpgsql';

-- Trigger for auto-updating timestamps on github_installations
DROP TRIGGER IF EXISTS update_github_installations_updated_at ON github_installations;
CREATE TRIGGER update_github_installations_updated_at 
  BEFORE UPDATE ON github_installations 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- Verify tables were created
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('github_installations', 'installation_state_tokens', 'organization_members')
ORDER BY table_name;
