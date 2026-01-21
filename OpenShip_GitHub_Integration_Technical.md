# OpenShip: GitHub Integration & Repository Management 🔧

## 🎯 GitHub Requirements & Permissions

### GitHub App vs OAuth App Decision

**We'll use GitHub App (not OAuth) because:**
- ✅ Organization-level installation
- ✅ Fine-grained permissions
- ✅ Higher rate limits (5000 requests/hour)
- ✅ Can act on behalf of app (not user)
- ✅ Webhook reliability
- ✅ Enterprise-friendly

### Required GitHub App Permissions

```json
{
  "name": "OpenShip",
  "description": "AI-powered issue triage and contributor management",
  "homepage_url": "https://openship.dev",
  "webhook_url": "https://api.openship.dev/webhooks/github",
  "permissions": {
    // Repository permissions
    "issues": "write",           // Create, edit, close issues
    "pull_requests": "write",    // Manage PRs, reviews, merges
    "metadata": "read",          // Basic repo info
    "contents": "read",          // Read repository contents (for analysis)
    "repository_hooks": "write", // Manage webhooks
    
    // Issue & PR management
    "statuses": "write",         // Update commit statuses
    "checks": "write",           // Create check runs
    "deployments": "read",       // Read deployment info
    
    // Collaboration
    "members": "read",           // Read org members
    "organization_administration": "read", // Read org settings
    
    // Optional (for advanced features)
    "actions": "read",           // Read GitHub Actions
    "packages": "read",          // Read package info
    "pages": "read"              // Read GitHub Pages
  },
  
  "events": [
    "issues",
    "issue_comment", 
    "pull_request",
    "pull_request_review",
    "pull_request_review_comment",
    "push",
    "release",
    "label",
    "milestone",
    "member",
    "repository"
  ]
}
```

---

## 🔄 Repository Management Strategy

### 1. GitHub App Installation Flow

```typescript
// Step 1: User installs GitHub App
// GitHub redirects to: https://openship.dev/setup?installation_id=12345&setup_action=install

// /pages/setup.tsx
export default function SetupPage() {
  const { installation_id, setup_action } = useRouter().query;
  
  useEffect(() => {
    if (setup_action === 'install') {
      handleInstallation(installation_id);
    }
  }, [installation_id, setup_action]);
  
  async function handleInstallation(installationId: string) {
    // 1. Get installation details from GitHub
    const installation = await getInstallationDetails(installationId);
    
    // 2. Get accessible repositories
    const repos = await getInstallationRepositories(installationId);
    
    // 3. Create organization in our database
    await createOrganization(installation, repos);
    
    // 4. Set up webhooks for each repository
    await setupWebhooks(installationId, repos);
    
    // 5. Start initial repository analysis
    await queueRepositoryAnalysis(repos);
  }
}

// /lib/github.ts
class GitHubAppManager {
  private app: App;
  
  constructor() {
    this.app = new App({
      appId: process.env.GITHUB_APP_ID!,
      privateKey: process.env.GITHUB_PRIVATE_KEY!,
      webhooks: {
        secret: process.env.GITHUB_WEBHOOK_SECRET!
      }
    });
  }
  
  async getInstallationDetails(installationId: string) {
    const octokit = await this.app.getInstallationOctokit(parseInt(installationId));
    
    // Get installation info
    const { data: installation } = await octokit.rest.apps.getInstallation({
      installation_id: parseInt(installationId)
    });
    
    return {
      id: installation.id,
      account: installation.account,
      permissions: installation.permissions,
      repositorySelection: installation.repository_selection
    };
  }
  
  async getInstallationRepositories(installationId: string) {
    const octokit = await this.app.getInstallationOctokit(parseInt(installationId));
    
    // Get all accessible repositories
    const { data } = await octokit.rest.apps.listReposAccessibleToInstallation({
      per_page: 100
    });
    
    return data.repositories.map(repo => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      private: repo.private,
      defaultBranch: repo.default_branch,
      language: repo.language,
      stargazersCount: repo.stargazers_count,
      forksCount: repo.forks_count,
      openIssuesCount: repo.open_issues_count,
      hasIssues: repo.has_issues,
      hasProjects: repo.has_projects,
      hasWiki: repo.has_wiki
    }));
  }
}
```

### 2. Database Schema for Repository Management

```sql
-- Organizations (GitHub orgs/users)
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  github_installation_id BIGINT UNIQUE NOT NULL,
  github_id BIGINT NOT NULL, -- org or user ID
  login VARCHAR(255) NOT NULL, -- org/user login name
  name VARCHAR(255), -- display name
  type VARCHAR(20) NOT NULL, -- 'Organization' or 'User'
  avatar_url TEXT,
  
  -- OpenShip settings
  plan_type VARCHAR(50) DEFAULT 'free',
  webhook_secret TEXT NOT NULL,
  settings JSONB DEFAULT '{}',
  
  -- GitHub App info
  permissions JSONB NOT NULL,
  repository_selection VARCHAR(20) NOT NULL, -- 'all' or 'selected'
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Repositories
CREATE TABLE repositories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  
  -- GitHub data
  github_id BIGINT UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  private BOOLEAN DEFAULT false,
  default_branch VARCHAR(100) DEFAULT 'main',
  language VARCHAR(50),
  
  -- Repository stats
  stargazers_count INTEGER DEFAULT 0,
  forks_count INTEGER DEFAULT 0,
  open_issues_count INTEGER DEFAULT 0,
  
  -- Features
  has_issues BOOLEAN DEFAULT true,
  has_projects BOOLEAN DEFAULT false,
  has_wiki BOOLEAN DEFAULT false,
  
  -- OpenShip management
  is_active BOOLEAN DEFAULT true, -- managed by OpenShip
  webhook_configured BOOLEAN DEFAULT false,
  last_synced_at TIMESTAMP,
  sync_status VARCHAR(50) DEFAULT 'pending', -- pending, syncing, completed, failed
  
  -- Analysis status
  analysis_status VARCHAR(50) DEFAULT 'pending', -- pending, analyzing, completed, failed
  last_analyzed_at TIMESTAMP,
  
  -- Settings
  settings JSONB DEFAULT '{}',
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Repository maintainers (who can manage this repo)
CREATE TABLE repository_maintainers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  repo_id UUID REFERENCES repositories(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  
  -- GitHub data
  github_user_id BIGINT NOT NULL,
  github_username VARCHAR(255) NOT NULL,
  
  -- Permissions
  role VARCHAR(50) NOT NULL, -- 'admin', 'maintain', 'push', 'triage', 'pull'
  permissions JSONB DEFAULT '{}',
  
  -- Status
  is_active BOOLEAN DEFAULT true,
  added_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(repo_id, github_user_id)
);

-- Webhook events log
CREATE TABLE webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID REFERENCES organizations(id),
  repo_id UUID REFERENCES repositories(id),
  
  -- Event data
  github_event_type VARCHAR(100) NOT NULL,
  github_delivery_id VARCHAR(255) UNIQUE NOT NULL,
  payload JSONB NOT NULL,
  
  -- Processing
  processed BOOLEAN DEFAULT false,
  processed_at TIMESTAMP,
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  
  created_at TIMESTAMP DEFAULT NOW()
);
```

### 3. Repository Synchronization

```typescript
// /lib/repositorySync.ts
class RepositorySyncManager {
  async syncOrganizationRepositories(orgId: string) {
    const org = await this.getOrganization(orgId);
    const installationId = org.github_installation_id;
    
    try {
      // 1. Get current repositories from GitHub
      const githubRepos = await this.github.getInstallationRepositories(installationId);
      
      // 2. Get existing repositories from database
      const existingRepos = await this.getOrganizationRepositories(orgId);
      
      // 3. Find new, updated, and removed repositories
      const { newRepos, updatedRepos, removedRepos } = this.compareRepositories(
        githubRepos, 
        existingRepos
      );
      
      // 4. Add new repositories
      for (const repo of newRepos) {
        await this.addRepository(orgId, repo);
      }
      
      // 5. Update existing repositories
      for (const repo of updatedRepos) {
        await this.updateRepository(repo.id, repo.changes);
      }
      
      // 6. Handle removed repositories (mark as inactive)
      for (const repo of removedRepos) {
        await this.deactivateRepository(repo.id);
      }
      
      // 7. Sync repository collaborators
      await this.syncRepositoryCollaborators(orgId, githubRepos);
      
    } catch (error) {
      console.error('Repository sync failed:', error);
      throw error;
    }
  }
  
  async addRepository(orgId: string, githubRepo: any) {
    // 1. Create repository record
    const { data: repo } = await supabase
      .from('repositories')
      .insert({
        org_id: orgId,
        github_id: githubRepo.id,
        name: githubRepo.name,
        full_name: githubRepo.fullName,
        private: githubRepo.private,
        default_branch: githubRepo.defaultBranch,
        language: githubRepo.language,
        stargazers_count: githubRepo.stargazersCount,
        forks_count: githubRepo.forksCount,
        open_issues_count: githubRepo.openIssuesCount,
        has_issues: githubRepo.hasIssues,
        has_projects: githubRepo.hasProjects,
        has_wiki: githubRepo.hasWiki,
        is_active: true,
        sync_status: 'completed'
      })
      .select()
      .single();
    
    // 2. Configure webhook for this repository
    await this.configureRepositoryWebhook(repo.id);
    
    // 3. Queue for initial analysis
    await this.queueRepositoryAnalysis(repo.id);
    
    // 4. Sync existing issues and PRs
    await this.queueInitialDataSync(repo.id);
    
    return repo;
  }
  
  async configureRepositoryWebhook(repoId: string) {
    const repo = await this.getRepository(repoId);
    const org = await this.getOrganization(repo.org_id);
    
    try {
      const octokit = await this.github.getInstallationOctokit(
        org.github_installation_id
      );
      
      // Check if webhook already exists
      const { data: hooks } = await octokit.rest.repos.listWebhooks({
        owner: repo.full_name.split('/')[0],
        repo: repo.name
      });
      
      const existingHook = hooks.find(hook => 
        hook.config.url?.includes('openship.dev')
      );
      
      if (!existingHook) {
        // Create new webhook
        await octokit.rest.repos.createWebhook({
          owner: repo.full_name.split('/')[0],
          repo: repo.name,
          config: {
            url: `https://api.openship.dev/webhooks/github/${org.id}`,
            content_type: 'json',
            secret: org.webhook_secret,
            insecure_ssl: '0'
          },
          events: [
            'issues',
            'issue_comment',
            'pull_request',
            'pull_request_review',
            'pull_request_review_comment',
            'push',
            'release',
            'label',
            'milestone'
          ],
          active: true
        });
      }
      
      // Update repository webhook status
      await supabase
        .from('repositories')
        .update({ webhook_configured: true })
        .eq('id', repoId);
        
    } catch (error) {
      console.error('Webhook configuration failed:', error);
      throw error;
    }
  }
}
```

### 4. Real-time Data Synchronization

```typescript
// /api/webhooks/github/[orgId].ts
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { orgId } = req.query;
  
  try {
    // 1. Verify webhook signature
    const signature = req.headers['x-hub-signature-256'] as string;
    const payload = JSON.stringify(req.body);
    
    if (!verifyWebhookSignature(payload, signature, orgId as string)) {
      return res.status(401).json({ error: 'Invalid signature' });
    }
    
    // 2. Log webhook event
    const eventId = await logWebhookEvent(orgId as string, req);
    
    // 3. Process event based on type
    const eventType = req.headers['x-github-event'] as string;
    
    switch (eventType) {
      case 'issues':
        await handleIssueEvent(req.body, orgId as string);
        break;
        
      case 'pull_request':
        await handlePullRequestEvent(req.body, orgId as string);
        break;
        
      case 'issue_comment':
        await handleIssueCommentEvent(req.body, orgId as string);
        break;
        
      case 'repository':
        await handleRepositoryEvent(req.body, orgId as string);
        break;
        
      case 'installation':
        await handleInstallationEvent(req.body, orgId as string);
        break;
        
      default:
        console.log(`Unhandled event type: ${eventType}`);
    }
    
    // 4. Mark event as processed
    await markEventProcessed(eventId);
    
    res.status(200).json({ received: true });
    
  } catch (error) {
    console.error('Webhook processing failed:', error);
    res.status(500).json({ error: 'Processing failed' });
  }
}

async function handleIssueEvent(payload: any, orgId: string) {
  const { action, issue, repository } = payload;
  
  // Find repository in our database
  const repo = await findRepositoryByGithubId(repository.id);
  if (!repo) {
    console.log(`Repository ${repository.full_name} not found in database`);
    return;
  }
  
  switch (action) {
    case 'opened':
      await createIssue(repo.id, issue);
      await notifyMaintainers(repo.id, 'new_issue', issue);
      break;
      
    case 'closed':
      await updateIssueStatus(issue.id, 'closed');
      break;
      
    case 'reopened':
      await updateIssueStatus(issue.id, 'open');
      break;
      
    case 'edited':
      await updateIssue(issue.id, issue);
      break;
      
    case 'labeled':
    case 'unlabeled':
      await updateIssueLabels(issue.id, issue.labels);
      break;
      
    case 'assigned':
    case 'unassigned':
      await updateIssueAssignees(issue.id, issue.assignees);
      break;
  }
}
```

### 5. GitHub API Rate Limiting & Optimization

```typescript
// /lib/githubRateLimit.ts
class GitHubRateLimitManager {
  private rateLimits = new Map<string, RateLimit>();
  
  async makeRequest<T>(
    installationId: string, 
    requestFn: (octokit: Octokit) => Promise<T>
  ): Promise<T> {
    const octokit = await this.app.getInstallationOctokit(parseInt(installationId));
    
    // Check rate limit before making request
    await this.checkRateLimit(installationId);
    
    try {
      const result = await requestFn(octokit);
      
      // Update rate limit info from response headers
      this.updateRateLimit(installationId, octokit.request.endpoint.DEFAULTS.headers);
      
      return result;
    } catch (error) {
      if (error.status === 403 && error.message.includes('rate limit')) {
        // Handle rate limit exceeded
        await this.handleRateLimitExceeded(installationId);
        throw new Error('Rate limit exceeded, please try again later');
      }
      throw error;
    }
  }
  
  private async checkRateLimit(installationId: string) {
    const rateLimit = this.rateLimits.get(installationId);
    
    if (rateLimit && rateLimit.remaining < 100) {
      const resetTime = new Date(rateLimit.reset * 1000);
      const waitTime = resetTime.getTime() - Date.now();
      
      if (waitTime > 0) {
        console.log(`Rate limit low, waiting ${waitTime}ms`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }
  
  // Batch requests to minimize API calls
  async batchRepositorySync(installationId: string, repoIds: number[]) {
    const batchSize = 10; // Process 10 repos at a time
    const batches = [];
    
    for (let i = 0; i < repoIds.length; i += batchSize) {
      batches.push(repoIds.slice(i, i + batchSize));
    }
    
    for (const batch of batches) {
      await Promise.all(
        batch.map(repoId => this.syncSingleRepository(installationId, repoId))
      );
      
      // Small delay between batches to respect rate limits
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
}
```

## 🔧 Technical Challenges & Solutions

### 1. Repository Access Management

**Challenge:** Users can install app on some repos, not others
**Solution:** 
```typescript
// Always check repository access before operations
async function ensureRepositoryAccess(installationId: string, repoId: number) {
  const accessibleRepos = await getInstallationRepositories(installationId);
  const hasAccess = accessibleRepos.some(repo => repo.id === repoId);
  
  if (!hasAccess) {
    throw new Error('Repository not accessible to this installation');
  }
  
  return true;
}
```

### 2. Webhook Reliability

**Challenge:** Webhooks can fail or be missed
**Solution:**
```typescript
// Periodic sync to catch missed events
async function periodicSync(orgId: string) {
  const lastSync = await getLastSyncTime(orgId);
  const since = lastSync || new Date(Date.now() - 24 * 60 * 60 * 1000); // 24h ago
  
  // Sync issues updated since last sync
  const issues = await github.getIssuesSince(orgId, since);
  await syncIssues(orgId, issues);
  
  // Sync PRs updated since last sync  
  const prs = await github.getPRsSince(orgId, since);
  await syncPRs(orgId, prs);
}
```

### 3. Large Organization Scaling

**Challenge:** Orgs with 100+ repos, 1000+ issues
**Solution:**
```typescript
// Prioritized sync based on repository activity
async function prioritizedSync(orgId: string) {
  const repos = await getOrganizationRepositories(orgId);
  
  // Sort by activity (stars, recent issues, etc.)
  const sortedRepos = repos.sort((a, b) => {
    const scoreA = a.stargazers_count + a.recent_activity_score;
    const scoreB = b.stargazers_count + b.recent_activity_score;
    return scoreB - scoreA;
  });
  
  // Sync high-priority repos first
  for (const repo of sortedRepos) {
    await syncRepository(repo.id);
  }
}
```

## 🎯 Summary: What We Need from GitHub

### Required:
✅ **GitHub App** (not OAuth) - Organization-level installation
✅ **Webhook endpoints** - Real-time event notifications  
✅ **Repository permissions** - Read metadata, manage issues/PRs
✅ **Installation API** - Get accessible repositories
✅ **Issues API** - Full CRUD operations
✅ **Pull Requests API** - Management and reviews

### Optional (for advanced features):
- **Actions API** - CI/CD integration
- **Packages API** - Release management
- **Projects API** - Project board integration
- **Teams API** - Advanced team management

### Rate Limits:
- **5000 requests/hour** per installation (GitHub App)
- **Smart batching** and caching to optimize usage
- **Webhook-first approach** to minimize API calls
- **Periodic sync** as backup for missed events

Yeh complete technical architecture hai GitHub integration ke liye! Sab kuch properly managed aur scalable! 🔧✨