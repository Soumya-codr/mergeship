import { Octokit } from '@octokit/rest'

export class GitHubAppManager {
  constructor() {
    // No App auth needed - we use user tokens directly
  }

  // analyzeGitHubProfile method starts here
  async analyzeGitHubProfile(username: string, token?: string) {
    // Use user token if available, otherwise fall back to unauthenticated (or App auth if configured)
    const octokit = new Octokit(token ? { auth: token } : {})

    try {
      // Get user profile
      const { data: profile } = await octokit.rest.users.getByUsername({
        username
      })

      // Get user repositories
      const { data: repos } = await octokit.rest.repos.listForUser({
        username,
        type: 'all',
        sort: 'updated',
        per_page: 100
      })

      // Analyze languages and complexity
      const languages = new Map<string, number>()
      const frameworks = new Set<string>()
      let totalStars = 0
      let totalForks = 0

      for (const repo of repos) {
        if (repo.language) {
          languages.set(repo.language, (languages.get(repo.language) || 0) + 1)
        }

        totalStars += repo.stargazers_count || 0
        totalForks += repo.forks_count || 0

        // Detect frameworks from repo names and descriptions
        const repoText = `${repo.name} ${repo.description || ''}`.toLowerCase()
        if (repoText.includes('react')) frameworks.add('React')
        if (repoText.includes('vue')) frameworks.add('Vue.js')
        if (repoText.includes('angular')) frameworks.add('Angular')
        if (repoText.includes('node')) frameworks.add('Node.js')
        if (repoText.includes('express')) frameworks.add('Express')
        if (repoText.includes('django')) frameworks.add('Django')
        if (repoText.includes('flask')) frameworks.add('Flask')
        if (repoText.includes('rails')) frameworks.add('Ruby on Rails')
        if (repoText.includes('next')) frameworks.add('Next.js')
        if (repoText.includes('tailwind')) frameworks.add('Tailwind CSS')
      }

      // Calculate skill level
      const skillLevel = this.calculateSkillLevel({
        totalRepos: repos.length,
        accountAge: this.getAccountAge(profile.created_at),
        totalStars,
        totalForks,
        languagesDiversity: languages.size,
        publicRepos: profile.public_repos || 0
      })

      return {
        profile: {
          id: profile.id,
          login: profile.login,
          name: profile.name,
          email: profile.email,
          avatarUrl: profile.avatar_url,
          bio: profile.bio,
          company: profile.company,
          location: profile.location,
          publicRepos: profile.public_repos,
          followers: profile.followers,
          following: profile.following,
          createdAt: profile.created_at
        },
        skillLevel,
        primaryLanguages: Array.from(languages.entries())
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5)
          .map(([lang]) => lang),
        frameworks: Array.from(frameworks),
        stats: {
          totalRepos: repos.length,
          totalStars,
          totalForks,
          languagesDiversity: languages.size
        }
      }
    } catch (error) {
      console.error('Error analyzing GitHub profile:', error)
      throw new Error('Failed to analyze GitHub profile')
    }
  }

  private calculateSkillLevel(metrics: {
    totalRepos: number
    accountAge: number
    totalStars: number
    totalForks: number
    languagesDiversity: number
    publicRepos: number
  }): 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT' {
    let score = 0

    // Account age (max 25 points)
    const ageInYears = metrics.accountAge / 365
    score += Math.min(ageInYears * 5, 25)

    // Repository count (max 20 points)
    score += Math.min(metrics.totalRepos * 2, 20)

    // Stars received (max 25 points)
    score += Math.min(metrics.totalStars / 10, 25)

    // Language diversity (max 15 points)
    score += Math.min(metrics.languagesDiversity * 3, 15)

    // Public repos (max 15 points)
    score += Math.min(metrics.publicRepos, 15)

    if (score >= 80) return 'EXPERT'
    if (score >= 60) return 'ADVANCED'
    if (score >= 30) return 'INTERMEDIATE'
    return 'BEGINNER'
  }

  private getAccountAge(createdAt: string): number {
    const created = new Date(createdAt)
    const now = new Date()
    return Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24))
  }

  async createWebhook(installationId: number, owner: string, repo: string, webhookUrl: string) {
    const octokit = await this.getInstallationOctokit(installationId)

    try {
      // Check if webhook already exists
      const { data: hooks } = await octokit.rest.repos.listWebhooks({
        owner,
        repo
      })

      const existingHook = hooks.find((hook: any) =>
        hook.config.url?.includes('openship.dev')
      )

      if (existingHook) {
        return existingHook
      }

      // Create new webhook
      const { data: webhook } = await octokit.rest.repos.createWebhook({
        owner,
        repo,
        config: {
          url: webhookUrl,
          content_type: 'json',
          secret: process.env.GITHUB_WEBHOOK_SECRET!,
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
      })

      return webhook
    } catch (error) {
      console.error('Error creating webhook:', error)
      throw error
    }
  }
}

export const githubApp = new GitHubAppManager()