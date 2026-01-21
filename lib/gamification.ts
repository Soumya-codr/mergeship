export class GamificationEngine {
  // XP Points System
  static readonly XP_REWARDS = {
    // Issue Completion
    EASY_ISSUE: 50,
    MEDIUM_ISSUE: 150,
    HARD_ISSUE: 300,
    EXPERT_ISSUE: 500,
    
    // Quality Bonuses
    FIRST_TRY_MERGE: 25,
    CLEAN_CODE_BONUS: 50,
    COMPREHENSIVE_TESTS: 75,
    GOOD_DOCUMENTATION: 40,
    
    // Speed Bonuses
    QUICK_FIX: 30, // Completed in <2h
    SAME_DAY: 20,  // Completed same day
    
    // Streak Bonuses
    DAILY_STREAK_MULTIPLIER: 1.1, // 10% bonus per day
    WEEKLY_STREAK: 100,
    MONTHLY_STREAK: 500,
    
    // Special Achievements
    FIRST_CONTRIBUTION: 100,
    MENTOR_HELP: 75,
    BUG_HUNTER: 200, // Found and fixed critical bug
    TEAM_PLAYER: 150, // Helped other contributors
  }

  // Level Calculation
  static calculateLevel(totalXP: number): number {
    if (totalXP < 100) return 1
    if (totalXP < 300) return 2
    if (totalXP < 600) return 3
    if (totalXP < 1000) return 4
    if (totalXP < 1500) return 5
    
    // After level 5, each level needs 500 more XP
    return Math.floor((totalXP - 1000) / 500) + 5
  }

  // XP needed for next level
  static getXPForNextLevel(currentLevel: number): number {
    if (currentLevel < 5) {
      const thresholds = [100, 300, 600, 1000, 1500]
      return thresholds[currentLevel - 1] || 100
    }
    
    return 1000 + (currentLevel - 4) * 500
  }

  // Progress to next level (0-100%)
  static getLevelProgress(totalXP: number): number {
    const currentLevel = this.calculateLevel(totalXP)
    const currentLevelXP = this.getXPForNextLevel(currentLevel - 1)
    const nextLevelXP = this.getXPForNextLevel(currentLevel)
    
    const progress = ((totalXP - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100
    return Math.min(Math.max(progress, 0), 100)
  }

  // Achievement System
  static readonly ACHIEVEMENTS = {
    FIRST_PR: {
      name: "First Steps",
      description: "Submitted your first Pull Request",
      icon: "🎯",
      xp: 100,
      condition: (stats: any) => stats.totalPRs >= 1
    },
    
    BUG_HUNTER: {
      name: "Bug Hunter", 
      description: "Fixed 5 bug issues",
      icon: "🐛",
      xp: 200,
      condition: (stats: any) => stats.bugsFixed >= 5
    },
    
    STREAK_MASTER: {
      name: "Streak Master",
      description: "Maintained 7-day contribution streak", 
      icon: "🔥",
      xp: 300,
      condition: (stats: any) => stats.currentStreak >= 7
    },
    
    QUICK_DRAW: {
      name: "Quick Draw",
      description: "Completed 10 issues in under 2 hours",
      icon: "⚡",
      xp: 250,
      condition: (stats: any) => stats.quickFixes >= 10
    },
    
    MENTOR: {
      name: "Mentor",
      description: "Helped 5 other contributors",
      icon: "🎓",
      xp: 400,
      condition: (stats: any) => stats.helpedOthers >= 5
    },
    
    DOCUMENTATION_MASTER: {
      name: "Documentation Master",
      description: "Improved documentation in 10 PRs",
      icon: "📚",
      xp: 300,
      condition: (stats: any) => stats.docsPRs >= 10
    },

    ANIMATION_EXPERT: {
      name: "Animation Expert",
      description: "Completed 5 animation-related issues",
      icon: "🎨",
      xp: 250,
      condition: (stats: any) => stats.animationIssues >= 5
    },

    SECURITY_GUARDIAN: {
      name: "Security Guardian",
      description: "Fixed critical security vulnerabilities",
      icon: "🛡️",
      xp: 500,
      condition: (stats: any) => stats.securityFixes >= 3
    },

    COMMUNITY_BUILDER: {
      name: "Community Builder",
      description: "Active in community groups for 30 days",
      icon: "👥",
      xp: 350,
      condition: (stats: any) => stats.communityDays >= 30
    },

    PERFECTIONIST: {
      name: "Perfectionist",
      description: "10 PRs merged without any requested changes",
      icon: "✨",
      xp: 400,
      condition: (stats: any) => stats.perfectPRs >= 10
    }
  }

  // Check for new achievements
  static checkAchievements(userStats: any, existingAchievements: string[] = []): string[] {
    const newAchievements: string[] = []
    
    Object.entries(this.ACHIEVEMENTS).forEach(([key, achievement]) => {
      if (!existingAchievements.includes(key) && achievement.condition(userStats)) {
        newAchievements.push(key)
      }
    })
    
    return newAchievements
  }

  // Calculate XP for issue completion
  static calculateIssueXP(
    difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT',
    bonuses: {
      quickFix?: boolean
      sameDay?: boolean
      firstTry?: boolean
      cleanCode?: boolean
      hasTests?: boolean
      hasDocs?: boolean
      streakMultiplier?: number
    } = {}
  ): number {
    let baseXP = this.XP_REWARDS[`${difficulty}_ISSUE`] || this.XP_REWARDS.EASY_ISSUE
    let totalXP = baseXP
    
    // Apply bonuses
    if (bonuses.quickFix) totalXP += this.XP_REWARDS.QUICK_FIX
    if (bonuses.sameDay) totalXP += this.XP_REWARDS.SAME_DAY
    if (bonuses.firstTry) totalXP += this.XP_REWARDS.FIRST_TRY_MERGE
    if (bonuses.cleanCode) totalXP += this.XP_REWARDS.CLEAN_CODE_BONUS
    if (bonuses.hasTests) totalXP += this.XP_REWARDS.COMPREHENSIVE_TESTS
    if (bonuses.hasDocs) totalXP += this.XP_REWARDS.GOOD_DOCUMENTATION
    
    // Apply streak multiplier
    if (bonuses.streakMultiplier && bonuses.streakMultiplier > 1) {
      totalXP = Math.floor(totalXP * bonuses.streakMultiplier)
    }
    
    return totalXP
  }

  // Determine issue difficulty based on labels, complexity, etc.
  static determineIssueDifficulty(issue: {
    labels: string[]
    body?: string | null
    title: string
    estimatedHours?: number | null
  }): 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT' {
    const labels = issue.labels.map(l => l.toLowerCase())
    
    // Check explicit difficulty labels
    if (labels.includes('good-first-issue') || labels.includes('beginner-friendly')) {
      return 'EASY'
    }
    
    if (labels.includes('expert') || labels.includes('advanced')) {
      return 'EXPERT'
    }
    
    if (labels.includes('hard') || labels.includes('complex')) {
      return 'HARD'
    }
    
    // Check for complexity indicators
    const complexityIndicators = {
      easy: ['typo', 'documentation', 'readme', 'comment', 'style', 'css'],
      medium: ['feature', 'enhancement', 'api', 'component', 'ui'],
      hard: ['architecture', 'performance', 'database', 'migration', 'refactor'],
      expert: ['security', 'vulnerability', 'critical', 'breaking-change', 'algorithm']
    }
    
    const text = `${issue.title} ${issue.body || ''}`.toLowerCase()
    
    // Check for expert-level indicators
    if (complexityIndicators.expert.some(indicator => text.includes(indicator))) {
      return 'EXPERT'
    }
    
    // Check for hard-level indicators
    if (complexityIndicators.hard.some(indicator => text.includes(indicator))) {
      return 'HARD'
    }
    
    // Check for medium-level indicators
    if (complexityIndicators.medium.some(indicator => text.includes(indicator))) {
      return 'MEDIUM'
    }
    
    // Check estimated hours
    if (issue.estimatedHours) {
      if (issue.estimatedHours <= 2) return 'EASY'
      if (issue.estimatedHours <= 8) return 'MEDIUM'
      if (issue.estimatedHours <= 20) return 'HARD'
      return 'EXPERT'
    }
    
    // Default to easy for simple issues
    return 'EASY'
  }

  // Calculate XP reward for an issue
  static calculateXPReward(difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT'): number {
    return this.XP_REWARDS[`${difficulty}_ISSUE`] || this.XP_REWARDS.EASY_ISSUE
  }

  // Get skill level requirements for issues
  static getSkillRequirements(difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT'): {
    minLevel: number
    recommendedLevel: number
    skillLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'
  } {
    switch (difficulty) {
      case 'EASY':
        return { minLevel: 1, recommendedLevel: 3, skillLevel: 'BEGINNER' }
      case 'MEDIUM':
        return { minLevel: 3, recommendedLevel: 6, skillLevel: 'INTERMEDIATE' }
      case 'HARD':
        return { minLevel: 6, recommendedLevel: 10, skillLevel: 'ADVANCED' }
      case 'EXPERT':
        return { minLevel: 10, recommendedLevel: 15, skillLevel: 'EXPERT' }
      default:
        return { minLevel: 1, recommendedLevel: 3, skillLevel: 'BEGINNER' }
    }
  }
}