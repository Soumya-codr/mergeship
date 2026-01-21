import { Octokit } from '@octokit/core'

// GraphQL queries
const TOTAL_PRS_QUERY = `
  query($username: String!) {
    user(login: $username) {
      pullRequests(states: MERGED) {
        totalCount
      }
      contributionsCollection {
        totalPullRequestContributions
      }
    }
  }
`

const TOTAL_ISSUES_QUERY = `
  query($username: String!) {
    user(login: $username) {
      issues(states: CLOSED, filterBy: {createdBy: $username}) {
        totalCount
      }
      contributionsCollection {
        totalIssueContributions
        totalCommitContributions
      }
    }
  }
`

const CONTRIBUTION_STREAK_QUERY = `
  query($username: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $username) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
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

/**
 * Fetch total merged PRs for a user
 */
export async function fetchTotalPRs(username: string, accessToken: string): Promise<number> {
  try {
    const octokit = new Octokit({ auth: accessToken })

    const response: any = await octokit.graphql(TOTAL_PRS_QUERY, { username })

    // Return total from contributionsCollection (more accurate)
    return response.user.contributionsCollection.totalPullRequestContributions || 0
  } catch (error) {
    console.error('Error fetching PRs:', error)
    return 0
  }
}

/**
 * Fetch total closed issues for a user
 */
export async function fetchTotalIssues(username: string, accessToken: string): Promise<number> {
  try {
    const octokit = new Octokit({ auth: accessToken })

    const response: any = await octokit.graphql(TOTAL_ISSUES_QUERY, { username })

    // Return total issue contributions
    return response.user.contributionsCollection.totalIssueContributions || 0
  } catch (error) {
    console.error('Error fetching issues:', error)
    return 0
  }
}

/**
 * Calculate contribution streaks (current and best)
 */
export async function calculateStreaks(username: string, accessToken: string): Promise<{ current: number; best: number }> {
  try {
    const octokit = new Octokit({ auth: accessToken })

    // Fetch last year of contributions
    const to = new Date().toISOString()
    const from = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString()

    const response: any = await octokit.graphql(CONTRIBUTION_STREAK_QUERY, {
      username,
      from,
      to
    })

    const weeks = response.user.contributionsCollection.contributionCalendar.weeks

    // Flatten all contribution days
    const allDays: { date: string; contributionCount: number }[] = []
    weeks.forEach((week: any) => {
      allDays.push(...week.contributionDays)
    })

    // Sort by date descending (newest first)
    allDays.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    // Calculate current streak (from today backwards)
    let currentStreak = 0
    const today = new Date().toISOString().split('T')[0]

    for (let i = 0; i < allDays.length; i++) {
      const day = allDays[i]
      const dayDate = day.date

      // Check if this is today or yesterday (allowing 1-day gaps)
      if (i === 0 && dayDate !== today) {
        // If first day isn't today, check if it's yesterday
        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        if (dayDate !== yesterday) {
          break // Streak is broken
        }
      }

      if (day.contributionCount > 0) {
        currentStreak++
      } else {
        break // Streak broken
      }
    }

    // Calculate best streak
    let bestStreak = 0
    let tempStreak = 0

    // Sort ascending for best streak calculation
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

    return {
      current: currentStreak,
      best: bestStreak
    }
  } catch (error) {
    console.error('Error calculating streaks:', error)
    return { current: 0, best: 0 }
  }
}

/**
 * Fetch all GitHub stats at once
 */
export async function fetchGitHubStats(username: string, accessToken: string) {
  const [totalPRs, totalIssues, streaks] = await Promise.all([
    fetchTotalPRs(username, accessToken),
    fetchTotalIssues(username, accessToken),
    calculateStreaks(username, accessToken)
  ])

  return {
    totalPRs,
    totalIssues,
    currentStreak: streaks.current,
    bestStreak: streaks.best
  }
}

// GraphQL query for fetching user's repositories
const USER_REPOSITORIES_QUERY = `
  query($cursor: String) {
    viewer {
      repositories(first: 100, after: $cursor, ownerAffiliations: [OWNER, ORGANIZATION_MEMBER, COLLABORATOR]) {
        nodes {
          id
          name
          nameWithOwner
          description
          stargazerCount
          forkCount
          isPrivate
          primaryLanguage {
            name
          }
          defaultBranchRef {
            name
          }
          homepageUrl
          watchers {
            totalCount
          }
          issues(states: OPEN) {
            totalCount
          }
          repositoryTopics(first: 10) {
            nodes {
              topic {
                name
              }
            }
          }
          viewerPermission
          owner {
            login
          }
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }
  }
`

/**
 * Fetch user's owned repositories (all pages)
 */
export async function fetchUserRepositories(accessToken: string): Promise<any[]> {
  try {
    const octokit = new Octokit({ auth: accessToken })
    let allRepos: any[] = []
    let hasNextPage = true
    let cursor: string | null = null

    while (hasNextPage) {
      const response: any = await octokit.graphql(USER_REPOSITORIES_QUERY, { cursor })

      const { nodes, pageInfo } = response.viewer.repositories
      allRepos = allRepos.concat(nodes)

      hasNextPage = pageInfo.hasNextPage
      cursor = pageInfo.endCursor
    }

    return allRepos
  } catch (error) {
    console.error('Error fetching user repositories:', error)
    return []
  }
}

