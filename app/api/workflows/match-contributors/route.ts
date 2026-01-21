import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase-server';

export async function POST(req: NextRequest) {
    try {
        const supabase = createServerClient();

        // Verify API key
        const authHeader = req.headers.get('authorization');
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json({ error: 'Missing or invalid API key' }, { status: 401 });
        }

        const body = await req.json();
        const { owner, repo, issue_number, title, body: issueBody, labels } = body;

        // Get matching contributors from database
        const { data: contributors } = await supabase
            .from('contributors')
            .select('*')
            .eq('is_active', true)
            .limit(20);

        if (!contributors || contributors.length === 0) {
            return NextResponse.json({
                success: true,
                matched_contributors: []
            });
        }

        // Analyze issue and match with contributors
        const matches = await matchContributorsToIssue(
            { title, body: issueBody, labels },
            contributors
        );

        // Sort by match score
        matches.sort((a, b) => b.match_score - a.match_score);

        return NextResponse.json({
            success: true,
            matched_contributors: matches.slice(0, 10),
            total_matches: matches.length
        });

    } catch (error: any) {
        console.error('Error matching contributors:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

// Match contributors to issue based on skills and experience
async function matchContributorsToIssue(issue: any, contributors: any[]) {
    const issueText = (issue.title + ' ' + issue.body).toLowerCase();
    const issueLabels = issue.labels || [];

    return contributors.map(contributor => {
        let matchScore = 0;
        const contributorSkills = contributor.skills || [];
        const contributorProfile = contributor.profile || {};

        // Skill matching (40% weight)
        let skillMatches = 0;
        contributorSkills.forEach((skill: string) => {
            if (issueText.includes(skill.toLowerCase())) {
                skillMatches++;
            }
        });
        matchScore += (skillMatches / Math.max(contributorSkills.length, 1)) * 40;

        // Label matching (20% weight)
        const contributorInterests = contributorProfile.interests || [];
        let labelMatches = 0;
        issueLabels.forEach((label: string) => {
            if (contributorInterests.includes(label)) {
                labelMatches++;
            }
        });
        matchScore += (labelMatches / Math.max(issueLabels.length, 1)) * 20;

        // Experience level (20% weight)
        const totalPRs = contributor.total_prs || 0;
        const experienceScore = Math.min(totalPRs / 50, 1) * 20;
        matchScore += experienceScore;

        // Availability (20% weight)
        const currentIssues = contributor.current_assigned_issues || 0;
        const availabilityScore = Math.max(0, (5 - currentIssues) / 5) * 20;
        matchScore += availabilityScore;

        return {
            id: contributor.id,
            github_username: contributor.github_username,
            avatar_url: contributor.avatar_url,
            skills: contributorSkills,
            total_prs: totalPRs,
            match_score: Math.round(matchScore),
            reasons: generateMatchReasons(skillMatches, labelMatches, totalPRs, currentIssues)
        };
    }).filter(match => match.match_score > 20); // Only return reasonable matches
}

function generateMatchReasons(skillMatches: number, labelMatches: number, totalPRs: number, currentIssues: number): string[] {
    const reasons: string[] = [];

    if (skillMatches > 0) {
        reasons.push(`Matches ${skillMatches} required skill${skillMatches > 1 ? 's' : ''}`);
    }

    if (labelMatches > 0) {
        reasons.push(`Interested in similar topics`);
    }

    if (totalPRs > 20) {
        reasons.push(`Experienced contributor (${totalPRs}+ PRs)`);
    }

    if (currentIssues < 2) {
        reasons.push(`Available for new issues`);
    }

    return reasons;
}
