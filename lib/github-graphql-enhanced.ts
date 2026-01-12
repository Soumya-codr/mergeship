import { Octokit } from '@octokit/core'

// ============================================
// TYPES & INTERFACES
// ============================================

export interface ContributionStats {
    totalPRs: number
    totalIssues: number
    totalCommits: number
    currentStreak: number
    bestStreak: number
}

export interface DetailedContributionStats extends ContributionStats {
    contributionsByRepo: RepoContribution[]
    languageContributions: LanguageContribution[]
    recentActivity: ActivityItem[]
    advancedProfile: AdvancedProfile
}

export interface RepoContribution {
    repoName: string
    repoUrl: string
    commits: number
    pullRequests: number
    issues: number
    stars: number
    isFork: boolean
}

export interface LanguageContribution {
    language: string
    commits: number
    pullRequests: number
    percentage: number
}

export interface ActivityItem {
    type: 'COMMIT' | 'PULL_REQUEST' | 'ISSUE' | 'REVIEW'
    title: string
    repoName: string
    timestamp: string
    url: string
}

export interface AdvancedProfile {
    followers: number
    following: number
    totalStars: number
    totalForks: number
    organizationCount: number
    organizations: string[]
    publicRepos: number
    privateRepos: number
}

export interface FetchProgress {
    stage: 'PRs' | 'Issues' | 'Commits' | 'Repos' | 'Activity' | 'Profile' | 'Complete'
    percentage: number
    message: string
}

// ============================================
// GRAPHQL QUERIES
// ============================================

const DETAILED_PROFILE_QUERY = `
  query($username: String!) {
    user(login: $username) {
      followers {
        totalCount
      }
      following {
        totalCount
      }
      repositories(first: 100, ownerAffiliations: OWNER, orderBy: {field: STARGAZERS, direction: DESC}) {
        totalCount
        nodes {
          name
          url
          stargazerCount
          forkCount
          isFork
          isPrivate
          primaryLanguage {
            name
          }
        }
      }
      organizations(first: 10) {
        totalCount
        nodes {
          login
          name
        }
      }
    }
  }
`

const CONTRIBUTION_BREAKDOWN_QUERY = `
  query($username: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $username) {
      contributionsCollection(from: $from, to: $to) {
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        commitContributionsByRepository(maxRepositories: 20) {
          repository {
            name
            url
            stargazerCount
            isFork
            primaryLanguage {
              name
            }
          }
          contributions {
            totalCount
          }
        }
        pullRequestContributionsByRepository(maxRepositories: 20) {
          repository {
            name
            url
          }
          contributions {
            totalCount
          }
        }
        issueContributionsByRepository(maxRepositories: 20) {
          repository {
            name
            url
          }
          contributions {
            totalCount
          }
        }
      }
    }
  }
`

const RECENT_ACTIVITY_QUERY = `
  query($username: String!) {
    user(login: $username) {
      contributionsCollection {
        commitContributionsByRepository(maxRepositories: 5) {
          repository {
            name
          }
          contributions(last: 10) {
            nodes {
              occurredAt
              commitCount
            }
          }
        }
        pullRequestContributions(last: 10) {
          nodes {
            pullRequest {
              title
              url
              createdAt
              repository {
                name
              }
            }
          }
        }
        issueContributions(last: 10) {
          nodes {
            issue {
              title
              url
              createdAt
              repository {
                name
              }
            }
          }
        }
      }
    }
  }
`

// ============================================
// ENHANCED GRAPHQL CLIENT
// ============================================

export class EnhancedGitHubGraphQL {
    private octokit: Octokit
    private username: string
    private progressCallback?: (progress: FetchProgress) => void
    private retryCount: number = 3
    private retryDelay: number = 1000

    constructor(accessToken: string, username: string, progressCallback?: (progress: FetchProgress) => void) {
        this.octokit = new Octokit({ auth: accessToken })
        this.username = username
        this.progressCallback = progressCallback
    }

    // ============================================
    // RETRY LOGIC
    // ============================================

    private async executeWithRetry<T>(
        queryFn: () => Promise<T>,
        context: string
    ): Promise<T> {
        let lastError: Error | null = null

        for (let attempt = 1; attempt <= this.retryCount; attempt++) {
            try {
                return await queryFn()
            } catch (error: any) {
                lastError = error
                console.warn(`${context} failed (attempt ${attempt}/${this.retryCount}):`, error)

                if (attempt < this.retryCount) {
                    await this.sleep(this.retryDelay * attempt)
                }
            }
        }

        throw new Error(`${context} failed after ${this.retryCount} attempts: ${lastError?.message}`)
    }

    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms))
    }

    // ============================================
    // PROGRESS TRACKING
    // ============================================

    private updateProgress(stage: FetchProgress['stage'], percentage: number, message: string) {
        if (this.progressCallback) {
            this.progressCallback({ stage, percentage, message })
        }
    }

    // ============================================
    // BASIC STATS (Compatible with existing code)
    // ============================================

    async fetchBasicStats(): Promise<ContributionStats> {
        this.updateProgress('PRs', 10, 'Fetching contribution data...')

        const to = new Date().toISOString()
        const from = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString()

        const response: any = await this.executeWithRetry(
            () => this.octokit.graphql(CONTRIBUTION_BREAKDOWN_QUERY, {
                username: this.username,
                from,
                to
            }),
            'Fetch basic stats'
        )

        const collection = response.user.contributionsCollection

        this.updateProgress('Issues', 50, 'Calculating streaks...')

        // Calculate streaks
        const streaks = await this.calculateStreaks()

        this.updateProgress('Complete', 100, 'Stats loaded!')

        return {
            totalPRs: collection.totalPullRequestContributions,
            totalIssues: collection.totalIssueContributions,
            totalCommits: collection.totalCommitContributions,
            currentStreak: streaks.current,
            bestStreak: streaks.best
        }
    }

    // ============================================
    // DETAILED STATS
    // ============================================

    async fetchDetailedStats(): Promise<DetailedContributionStats> {
        this.updateProgress('Repos', 20, 'Fetching repository data...')

        const to = new Date().toISOString()
        const from = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString()

        // Fetch contribution breakdown
        const breakdownResponse: any = await this.executeWithRetry(
            () => this.octokit.graphql(CONTRIBUTION_BREAKDOWN_QUERY, {
                username: this.username,
                from,
                to
            }),
            'Fetch contribution breakdown'
        )

        this.updateProgress('Activity', 40, 'Fetching recent activity...')

        // Fetch recent activity
        const activityResponse: any = await this.executeWithRetry(
            () => this.octokit.graphql(RECENT_ACTIVITY_QUERY, { username: this.username }),
            'Fetch recent activity'
        )

        this.updateProgress('Profile', 60, 'Fetching profile details...')

        // Fetch advanced profile
        const profileResponse: any = await this.executeWithRetry(
            () => this.octokit.graphql(DETAILED_PROFILE_QUERY, { username: this.username }),
            'Fetch advanced profile'
        )

        this.updateProgress('Complete', 80, 'Processing data...')

        // Process all data
        const collection = breakdownResponse.user.contributionsCollection
        const contributionsByRepo = this.processRepoContributions(collection)
        const languageContributions = this.processLanguageContributions(contributionsByRepo)
        const recentActivity = this.processRecentActivity(activityResponse.user.contributionsCollection)
        const advancedProfile = this.processAdvancedProfile(profileResponse.user)
        const streaks = await this.calculateStreaks()

        this.updateProgress('Complete', 100, 'Complete!')

        return {
            totalPRs: collection.totalPullRequestContributions,
            totalIssues: collection.totalIssueContributions,
            totalCommits: collection.totalCommitContributions,
            currentStreak: streaks.current,
            bestStreak: streaks.best,
            contributionsByRepo,
            languageContributions,
            recentActivity,
            advancedProfile
        }
    }

    // ============================================
    // DATA PROCESSING
    // ============================================

    private processRepoContributions(collection: any): RepoContribution[] {
        const repoMap = new Map<string, RepoContribution>()

        // Process commits
        collection.commitContributionsByRepository?.forEach((contrib: any) => {
            const repo = contrib.repository
            repoMap.set(repo.name, {
                repoName: repo.name,
                repoUrl: repo.url,
                commits: contrib.contributions.totalCount,
                pullRequests: 0,
                issues: 0,
                stars: repo.stargazerCount || 0,
                isFork: repo.isFork
            })
        })

        // Process PRs
        collection.pullRequestContributionsByRepository?.forEach((contrib: any) => {
            const repo = contrib.repository
            const existing = repoMap.get(repo.name)
            if (existing) {
                existing.pullRequests = contrib.contributions.totalCount
            } else {
                repoMap.set(repo.name, {
                    repoName: repo.name,
                    repoUrl: repo.url,
                    commits: 0,
                    pullRequests: contrib.contributions.totalCount,
                    issues: 0,
                    stars: 0,
                    isFork: false
                })
            }
        })

        // Process issues
        collection.issueContributionsByRepository?.forEach((contrib: any) => {
            const repo = contrib.repository
            const existing = repoMap.get(repo.name)
            if (existing) {
                existing.issues = contrib.contributions.totalCount
            } else {
                repoMap.set(repo.name, {
                    repoName: repo.name,
                    repoUrl: repo.url,
                    commits: 0,
                    pullRequests: 0,
                    issues: contrib.contributions.totalCount,
                    stars: 0,
                    isFork: false
                })
            }
        })

        return Array.from(repoMap.values())
            .sort((a, b) => (b.commits + b.pullRequests + b.issues) - (a.commits + a.pullRequests + a.issues))
            .slice(0, 20)
    }

    private processLanguageContributions(repoContribs: RepoContribution[]): LanguageContribution[] {
        // This is simplified - in real implementation, would need language data from repos
        // For now, return empty array - can be enhanced with repository language query
        return []
    }

    private processRecentActivity(collection: any): ActivityItem[] {
        const activities: ActivityItem[] = []

        // PRs
        collection.pullRequestContributions?.nodes?.forEach((node: any) => {
            activities.push({
                type: 'PULL_REQUEST',
                title: node.pullRequest.title,
                repoName: node.pullRequest.repository.name,
                timestamp: node.pullRequest.createdAt,
                url: node.pullRequest.url
            })
        })

        // Issues
        collection.issueContributions?.nodes?.forEach((node: any) => {
            activities.push({
                type: 'ISSUE',
                title: node.issue.title,
                repoName: node.issue.repository.name,
                timestamp: node.issue.createdAt,
                url: node.issue.url
            })
        })

        // Sort by timestamp
        return activities
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
            .slice(0, 20)
    }

    private processAdvancedProfile(user: any): AdvancedProfile {
        const repos = user.repositories.nodes || []
        const totalStars = repos.reduce((sum: number, repo: any) => sum + (repo.stargazerCount || 0), 0)
        const totalForks = repos.reduce((sum: number, repo: any) => sum + (repo.forkCount || 0), 0)
        const privateRepos = repos.filter((r: any) => r.isPrivate).length

        return {
            followers: user.followers.totalCount,
            following: user.following.totalCount,
            totalStars,
            totalForks,
            organizationCount: user.organizations.totalCount,
            organizations: user.organizations.nodes.map((org: any) => org.login),
            publicRepos: user.repositories.totalCount - privateRepos,
            privateRepos
        }
    }

    private async calculateStreaks(): Promise<{ current: number; best: number }> {
        const STREAK_QUERY = `
      query($username: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $username) {
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar {
              weeks {
                contributionDays {
                  contributionCount
                  date
                }
              }
            }
          }
        }
      }
    `

        const to = new Date().toISOString()
        const from = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString()

        const response: any = await this.octokit.graphql(STREAK_QUERY, {
            username: this.username,
            from,
            to
        })

        const weeks = response.user.contributionsCollection.contributionCalendar.weeks
        const allDays: { date: string; contributionCount: number }[] = []
        weeks.forEach((week: any) => {
            allDays.push(...week.contributionDays)
        })

        allDays.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

        let currentStreak = 0
        const today = new Date().toISOString().split('T')[0]

        for (let i = 0; i < allDays.length; i++) {
            const day = allDays[i]
            if (i === 0 && day.date !== today) {
                const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]
                if (day.date !== yesterday) break
            }
            if (day.contributionCount > 0) {
                currentStreak++
            } else {
                break
            }
        }

        let bestStreak = 0
        let tempStreak = 0
        const ascendingDays = [...allDays].sort((a, b) =>
            new Date(a.date).getTime() - new Date(b.date).getTime()
        )

        for (const day of ascendingDays) {
            if (day.contributionCount > 0) {
                tempStreak++
                bestStreak = Math.max(bestStreak, tempStreak)
            } else {
                tempStreak = 0
            }
        }

        return { current: currentStreak, best: bestStreak }
    }
}

// ============================================
// CONVENIENCE FUNCTIONS (Backward Compatible)
// ============================================

export async function fetchGitHubStats(
    username: string,
    accessToken: string,
    progressCallback?: (progress: FetchProgress) => void
): Promise<ContributionStats> {
    const client = new EnhancedGitHubGraphQL(accessToken, username, progressCallback)
    return await client.fetchBasicStats()
}

export async function fetchDetailedGitHubStats(
    username: string,
    accessToken: string,
    progressCallback?: (progress: FetchProgress) => void
): Promise<DetailedContributionStats> {
    const client = new EnhancedGitHubGraphQL(accessToken, username, progressCallback)
    return await client.fetchDetailedStats()
}
