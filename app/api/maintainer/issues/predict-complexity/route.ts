import { createServerClient } from '@/lib/supabase-server';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
    try {
        const supabase = createServerClient();

        // Get authenticated user
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { repo_id, issue_title, issue_description, labels } = body;

        if (!repo_id || !issue_title) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Get repository details
        const { data: repo } = await supabase
            .from('repositories')
            .select('*')
            .eq('id', repo_id)
            .single();

        if (!repo) {
            return NextResponse.json({ error: 'Repository not found' }, { status: 404 });
        }

        // Get historical issues for this repo
        const { data: historicalIssues } = await supabase
            .from('issues')
            .select('*')
            .eq('repo_id', repo_id)
            .eq('status', 'closed')
            .limit(100);

        // Analyze the issue
        const prediction = await predictIssueComplexity({
            title: issue_title,
            description: issue_description || '',
            labels: labels || [],
            repository: repo,
            historicalIssues: historicalIssues || []
        });

        return NextResponse.json({
            success: true,
            prediction
        });

    } catch (error: any) {
        console.error('Error predicting issue complexity:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to predict complexity' },
            { status: 500 }
        );
    }
}

// Main prediction function
async function predictIssueComplexity(data: any) {
    const { title, description, labels, repository, historicalIssues } = data;

    // Content analysis
    const contentFeatures = analyzeContent(title, description);

    // Historical analysis
    const historicalFeatures = analyzeHistoricalData(historicalIssues, labels);

    // Repository context
    const repoFeatures = analyzeRepository(repository);

    // Calculate complexity score (0-100)
    const complexityScore = calculateComplexityScore({
        ...contentFeatures,
        ...historicalFeatures,
        ...repoFeatures
    });

    // Estimate time based on complexity
    const estimatedHours = estimateCompletionTime(complexityScore, historicalFeatures);

    // Detect potential blockers
    const blockers = detectBlockers(title, description, labels);

    // Check for dependencies
    const dependencies = detectDependencies(description);

    // Suggest breakdown if complex
    const breakdown = complexityScore > 70
        ? suggestIssueBreakdown(title, description, complexityScore)
        : null;

    // Find similar past issues
    const similarIssues = findSimilarIssues(title, description, historicalIssues);

    // Calculate confidence
    const confidence = calculateConfidence(historicalIssues.length, contentFeatures);

    return {
        complexity: {
            score: complexityScore,
            level: getComplexityLevel(complexityScore),
            factors: getComplexityFactors(contentFeatures, historicalFeatures, repoFeatures)
        },
        timeEstimate: {
            hours: estimatedHours,
            range: {
                min: Math.max(1, Math.floor(estimatedHours * 0.7)),
                max: Math.ceil(estimatedHours * 1.3)
            },
            confidence: confidence
        },
        blockers: blockers,
        dependencies: dependencies,
        breakdown: breakdown,
        similarIssues: similarIssues.slice(0, 3),
        recommendations: generateRecommendations(complexityScore, blockers, dependencies)
    };
}

// Analyze issue content
function analyzeContent(title: string, description: string) {
    const text = (title + ' ' + description).toLowerCase();
    const wordCount = description.split(/\s+/).length;
    const codeBlockCount = (description.match(/```/g) || []).length / 2;
    const hasSteps = text.includes('steps to reproduce') || text.includes('step 1');
    const hasError = text.includes('error') || text.includes('exception') || text.includes('crash');
    const hasMultipleComponents = (text.match(/and|also|additionally|furthermore/g) || []).length;

    // Technical complexity indicators
    const technicalKeywords = ['api', 'database', 'authentication', 'security', 'performance', 'migration', 'refactor'];
    const technicalComplexity = technicalKeywords.filter(k => text.includes(k)).length;

    return {
        wordCount,
        codeBlockCount,
        hasSteps,
        hasError,
        hasMultipleComponents,
        technicalComplexity,
        descriptionLength: description.length
    };
}

// Analyze historical data
function analyzeHistoricalData(issues: any[], labels: string[]) {
    if (issues.length === 0) {
        return { averageCompletionTime: 4, similarIssueCount: 0 };
    }

    // Find issues with similar labels
    const similarIssues = issues.filter(issue => {
        const issueLabels = issue.labels || [];
        return labels.some(label => issueLabels.includes(label));
    });

    // Calculate average completion time
    const completionTimes = issues
        .filter(i => i.created_at && i.updated_at)
        .map(i => {
            const created = new Date(i.created_at).getTime();
            const completed = new Date(i.updated_at).getTime();
            return (completed - created) / (1000 * 60 * 60); // Hours
        });

    const averageCompletionTime = completionTimes.length > 0
        ? completionTimes.reduce((a, b) => a + b, 0) / completionTimes.length
        : 4;

    return {
        averageCompletionTime: Math.round(averageCompletionTime),
        similarIssueCount: similarIssues.length,
        totalHistoricalIssues: issues.length
    };
}

// Analyze repository context
function analyzeRepository(repo: any) {
    return {
        repoSize: repo.stars + repo.forks, // Proxy for repo complexity
        openIssues: repo.open_issues,
        language: repo.primary_language,
        isLargeRepo: (repo.stars + repo.forks) > 1000
    };
}

// Calculate overall complexity score
function calculateComplexityScore(features: any): number {
    let score = 0;

    // Content-based scoring (0-40 points)
    if (features.wordCount > 500) score += 15;
    else if (features.wordCount > 200) score += 10;
    else if (features.wordCount > 100) score += 5;

    if (features.codeBlockCount > 2) score += 10;
    else if (features.codeBlockCount > 0) score += 5;

    if (features.hasMultipleComponents > 3) score += 10;
    else if (features.hasMultipleComponents > 0) score += 5;

    if (features.technicalComplexity > 2) score += 15;
    else if (features.technicalComplexity > 0) score += 10;

    // Historical-based scoring (0-30 points)
    if (features.averageCompletionTime > 20) score += 20;
    else if (features.averageCompletionTime > 10) score += 15;
    else if (features.averageCompletionTime > 5) score += 10;
    else score += 5;

    if (features.similarIssueCount === 0) score += 10; // Unknown territory

    // Repository-based scoring (0-30 points)
    if (features.isLargeRepo) score += 15;
    if (features.openIssues > 50) score += 10;
    else if (features.openIssues > 20) score += 5;

    return Math.min(100, score);
}

// Estimate completion time
function estimateCompletionTime(complexityScore: number, historical: any): number {
    const baseTime = historical.averageCompletionTime || 4;
    const multiplier = complexityScore / 50; // 0.0 to 2.0

    return Math.round(baseTime * multiplier);
}

// Detect potential blockers
function detectBlockers(title: string, description: string, labels: string[]): string[] {
    const text = (title + ' ' + description).toLowerCase();
    const blockers: string[] = [];

    if (text.includes('migration') || text.includes('breaking change')) {
        blockers.push('Requires migration - may affect existing users');
    }

    if (text.includes('api') && text.includes('change')) {
        blockers.push('API changes require careful planning');
    }

    if (text.includes('security') || text.includes('vulnerability')) {
        blockers.push('Security review required before implementation');
    }

    if (text.includes('performance') && text.includes('optimization')) {
        blockers.push('Requires performance testing and benchmarking');
    }

    if (text.includes('database') && (text.includes('schema') || text.includes('structure'))) {
        blockers.push('Database schema changes may require data migration');
    }

    if (labels.includes('dependencies')) {
        blockers.push('Depends on other issues being resolved first');
    }

    return blockers;
}

// Detect dependencies
function detectDependencies(description: string): string[] {
    const dependencies: string[] = [];

    // Look for issue references (#123, #456)
    const issueRefs = description.match(/#\d+/g) || [];
    if (issueRefs.length > 0) {
        dependencies.push(`Relates to issues: ${issueRefs.join(', ')}`);
    }

    // Look for "depends on", "requires", "needs" patterns
    const dependencyPatterns = [
        /depends on (.+?)[\.\n]/gi,
        /requires (.+?)[\.\n]/gi,
        /needs (.+?)[\.\n]/gi
    ];

    for (const pattern of dependencyPatterns) {
        const matches = description.match(pattern);
        if (matches) {
            dependencies.push(...matches);
        }
    }

    return dependencies;
}

// Suggest issue breakdown
function suggestIssueBreakdown(title: string, description: string, score: number): string[] {
    const breakdown: string[] = [];

    if (score > 80) {
        breakdown.push('Research and design phase (spike)');
    }

    breakdown.push('Implement core functionality');

    if (description.toLowerCase().includes('test')) {
        breakdown.push('Add unit and integration tests');
    }

    if (description.toLowerCase().includes('documentation') || description.toLowerCase().includes('docs')) {
        breakdown.push('Update documentation');
    }

    if (score > 70) {
        breakdown.push('Code review and refinement');
    }

    return breakdown;
}

// Find similar past issues
function findSimilarIssues(title: string, description: string, historicalIssues: any[]) {
    const keywords = extractKeywords(title + ' ' + description);

    return historicalIssues
        .map(issue => {
            const issueText = (issue.title + ' ' + (issue.description || '')).toLowerCase();
            const matchCount = keywords.filter(k => issueText.includes(k)).length;

            return {
                ...issue,
                similarity: matchCount / keywords.length
            };
        })
        .filter(issue => issue.similarity > 0.3)
        .sort((a, b) => b.similarity - a.similarity);
}

// Extract keywords
function extractKeywords(text: string): string[] {
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'is', 'was', 'are', 'been']);
    const words = text.toLowerCase().match(/\b\w+\b/g) || [];
    return words
        .filter(w => w.length > 3 && !stopWords.has(w))
        .slice(0, 15);
}

// Calculate prediction confidence
function calculateConfidence(historicalCount: number, contentFeatures: any): number {
    let confidence = 50; // Base confidence

    // More historical data = higher confidence
    if (historicalCount > 50) confidence += 30;
    else if (historicalCount > 20) confidence += 20;
    else if (historicalCount > 10) confidence += 10;

    // Detailed description = higher confidence
    if (contentFeatures.wordCount > 200) confidence += 15;
    else if (contentFeatures.wordCount > 100) confidence += 10;

    // Code examples = higher confidence
    if (contentFeatures.codeBlockCount > 0) confidence += 5;

    return Math.min(100, confidence);
}

// Get complexity level label
function getComplexityLevel(score: number): string {
    if (score >= 80) return 'Very High';
    if (score >= 60) return 'High';
    if (score >= 40) return 'Medium';
    if (score >= 20) return 'Low';
    return 'Very Low';
}

// Get complexity factors breakdown
function getComplexityFactors(content: any, historical: any, repo: any) {
    return {
        contentComplexity: content.technicalComplexity > 2 ? 'High' : content.technicalComplexity > 0 ? 'Medium' : 'Low',
        scopeSize: content.wordCount > 200 ? 'Large' : content.wordCount > 100 ? 'Medium' : 'Small',
        historicalContext: historical.similarIssueCount > 5 ? 'Well-understood' : historical.similarIssueCount > 0 ? 'Somewhat familiar' : 'New territory',
        repoComplexity: repo.isLargeRepo ? 'Complex codebase' : 'Manageable codebase'
    };
}

// Generate recommendations
function generateRecommendations(score: number, blockers: string[], dependencies: string[]): string[] {
    const recommendations: string[] = [];

    if (score > 70) {
        recommendations.push('Consider breaking this into smaller sub-issues');
        recommendations.push('Assign to experienced contributor with relevant skills');
    }

    if (blockers.length > 0) {
        recommendations.push('Address blockers before starting implementation');
    }

    if (dependencies.length > 0) {
        recommendations.push('Resolve dependencies first to avoid rework');
    }

    if (score < 30) {
        recommendations.push('Good candidate for new contributors (good first issue)');
    }

    recommendations.push('Review similar past issues for implementation guidance');

    return recommendations;
}
