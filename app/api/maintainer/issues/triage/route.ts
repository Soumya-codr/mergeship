import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

export async function GET(request: NextRequest) {
    try {
        const supabase = createServerClient();

        // Get current user
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        // Fetch issues that need triage
        const { data: issues, error: issuesError } = await supabase
            .from('issues')
            .select(`
        *,
        repositories (
          id,
          name,
          full_name,
          language
        )
      `)
            .eq('state', 'open')
            .in('triage_status', ['PENDING', 'TRIAGED'])
            .order('created_at', { ascending: true })
            .limit(50);

        if (issuesError) {
            console.error('Error fetching issues:', issuesError);
            return NextResponse.json(
                { error: 'Failed to fetch issues for triage' },
                { status: 500 }
            );
        }

        // Get all maintainers for assignment suggestions
        const { data: maintainers } = await supabase
            .from('users')
            .select('id, github_username, github_id, primary_languages, experience_areas')
            .in('role', ['maintainer', 'both']);

        // Enhance each issue with AI suggestions
        const enhancedIssues = issues.map((issue) => {
            // AI-powered assignment suggestion
            const suggestedMaintainer = maintainers?.find((m) => {
                // Match based on language
                const languageMatch = m.primary_languages?.includes(issue.repositories?.language);
                // Match based on required skills
                const skillMatch = issue.required_skills?.some((skill: string) =>
                    m.experience_areas?.includes(skill)
                );
                return languageMatch || skillMatch;
            });

            // Priority classification based on labels and content
            let suggestedPriority = issue.priority;
            if (!suggestedPriority || suggestedPriority === 'MEDIUM') {
                if (issue.labels?.includes('critical') || issue.labels?.includes('security')) {
                    suggestedPriority = 'CRITICAL';
                } else if (issue.labels?.includes('bug') && issue.labels?.includes('high-priority')) {
                    suggestedPriority = 'HIGH';
                } else if (issue.labels?.includes('enhancement')) {
                    suggestedPriority = 'MEDIUM';
                } else if (issue.labels?.includes('good-first-issue')) {
                    suggestedPriority = 'LOW';
                }
            }

            // Generate AI summary
            const aiSummary = generateIssueSummary(issue);

            // Recommended actions
            const recommendedActions = [];
            if (!issue.assigned_to && suggestedMaintainer) {
                recommendedActions.push({
                    action: 'assign',
                    target: suggestedMaintainer.github_username,
                    reason: 'Best match based on expertise',
                });
            }
            if (suggestedPriority !== issue.priority) {
                recommendedActions.push({
                    action: 'update_priority',
                    value: suggestedPriority,
                    reason: 'Based on labels and content analysis',
                });
            }
            if (issue.labels?.includes('security') || issue.labels?.includes('critical')) {
                recommendedActions.push({
                    action: 'notify_team',
                    reason: 'Critical issue requires immediate attention',
                });
            }

            return {
                ...issue,
                ai_analysis: {
                    summary: aiSummary,
                    suggested_assignee: suggestedMaintainer,
                    suggested_priority: suggestedPriority,
                    recommended_actions: recommendedActions,
                },
            };
        });

        // Sort by priority (Critical > High > Medium > Low)
        const priorityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
        enhancedIssues.sort((a, b) => {
            const aPriority = priorityOrder[a.ai_analysis.suggested_priority as keyof typeof priorityOrder] ?? 4;
            const bPriority = priorityOrder[b.ai_analysis.suggested_priority as keyof typeof priorityOrder] ?? 4;
            return aPriority - bPriority;
        });

        // Categorize issues
        const categorized = {
            critical: enhancedIssues.filter((i) => i.ai_analysis.suggested_priority === 'CRITICAL'),
            high: enhancedIssues.filter((i) => i.ai_analysis.suggested_priority === 'HIGH'),
            medium: enhancedIssues.filter((i) => i.ai_analysis.suggested_priority === 'MEDIUM'),
            low: enhancedIssues.filter((i) => i.ai_analysis.suggested_priority === 'LOW'),
        };

        return NextResponse.json({
            success: true,
            issues: enhancedIssues,
            categorized,
            summary: {
                total: enhancedIssues.length,
                critical: categorized.critical.length,
                high: categorized.high.length,
                medium: categorized.medium.length,
                low: categorized.low.length,
                needs_assignment: enhancedIssues.filter((i) => !i.assigned_to).length,
            },
        });
    } catch (error) {
        console.error('Error in triage API:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Helper function to generate AI summary
function generateIssueSummary(issue: any): string {
    const title = issue.title || '';
    const body = issue.body || '';
    const labels = issue.labels || [];

    // Simple keyword-based summary (in production, use actual AI/ML)
    if (labels.includes('security') || labels.includes('vulnerability')) {
        return 'Security issue requiring immediate attention. Review and assign to security team.';
    }
    if (labels.includes('bug') && labels.includes('critical')) {
        return 'Critical bug affecting users. High priority for immediate resolution.';
    }
    if (labels.includes('enhancement') || labels.includes('feature')) {
        return 'Feature request or enhancement. Schedule for upcoming sprint.';
    }
    if (labels.includes('documentation')) {
        return 'Documentation improvement. Good candidate for new contributors.';
    }
    if (labels.includes('good-first-issue')) {
        return 'Beginner-friendly issue. Perfect for new contributors to the project.';
    }

    // Default summary
    return `Issue: ${title.slice(0, 100)}${title.length > 100 ? '...' : ''}`;
}
