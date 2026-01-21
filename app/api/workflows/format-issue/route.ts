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

        const apiKey = authHeader.replace('Bearer ', '');

        // TODO: Verify API key against database
        // For now, accept any key (implement proper auth later)

        const body = await req.json();
        const { owner, repo, issue_number, title, body: issueBody, author } = body;

        // Analyze issue content using AI
        const analysis = await analyzeIssueContent(title, issueBody);

        // Format the issue body
        const formattedBody = formatMarkdown(issueBody);

        // Detect labels
        const detectedLabels = detectLabels(title, issueBody, analysis);

        // Detect difficulty
        const difficulty = detectDifficulty(analysis);

        // Generate helpful comment
        const comment = generateIssueComment(analysis, detectedLabels, difficulty);

        return NextResponse.json({
            success: true,
            formatted_body: formattedBody !== issueBody ? formattedBody : null,
            labels: detectedLabels,
            difficulty,
            comment,
            analysis
        });

    } catch (error: any) {
        console.error('Error formatting issue:', error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

// AI analysis function
async function analyzeIssueContent(title: string, body: string) {
    // TODO: Integrate with OpenAI/Anthropic for deep analysis
    // For now, use keyword-based analysis

    const keywords = extractKeywords(title + ' ' + body);
    const category = categorizeIssue(title, body);
    const estimatedEffort = estimateEffort(body);

    return {
        keywords,
        category,
        estimatedEffort,
        hasSamplesCode: body.includes('```'),
        hasStepsToReproduce: body.toLowerCase().includes('steps to reproduce'),
        complexity: estimatedEffort > 4 ? 'high' : estimatedEffort > 2 ? 'medium' : 'low'
    };
}

// Format markdown properly
function formatMarkdown(text: string): string {
    if (!text) return text;

    let formatted = text;

    // Fix code blocks
    formatted = formatted.replace(/`([^`]+)`/g, '`$1`');

    // Ensure proper spacing around headers
    formatted = formatted.replace(/^(#{1,6})\s*(.+)$/gm, '\n$1 $2\n');

    // Clean up multiple newlines
    formatted = formatted.replace(/\n{3,}/g, '\n\n');

    return formatted.trim();
}

// Detect appropriate labels
function detectLabels(title: string, body: string, analysis: any): string[] {
    const labels: string[] = [];
    const text = (title + ' ' + body).toLowerCase();

    // Bug detection
    if (text.includes('bug') || text.includes('error') || text.includes('issue') || text.includes('fix')) {
        labels.push('bug');
    }

    // Feature request detection
    if (text.includes('feature') || text.includes('enhancement') || text.includes('add') || text.includes('implement')) {
        labels.push('enhancement');
    }

    // Documentation detection
    if (text.includes('documentation') || text.includes('docs') || text.includes('readme')) {
        labels.push('documentation');
    }

    // Question detection
    if (text.includes('question') || text.includes('how to') || text.includes('help')) {
        labels.push('question');
    }

    // Good first issue detection
    if (analysis.complexity === 'low' && labels.includes('bug') === false) {
        labels.push('good first issue');
    }

    return labels;
}

// Detect difficulty level
function detectDifficulty(analysis: any): string {
    if (analysis.complexity === 'high') return 'hard';
    if (analysis.complexity === 'medium') return 'medium';
    return 'easy';
}

// Generate helpful comment
function generateIssueComment(analysis: any, labels: string[], difficulty: string): string {
    let comment = `## 🤖 MergeShip AI Analysis\n\n`;

    comment += `**Detected Category:** ${analysis.category}\n`;
    comment += `**Difficulty Level:** \`${difficulty}\`\n`;
    comment += `**Estimated Effort:** ${analysis.estimatedEffort} hours\n\n`;

    if (labels.length > 0) {
        comment += `**Suggested Labels:** ${labels.map(l => `\`${l}\``).join(', ')}\n\n`;
    }

    if (!analysis.hasStepsToReproduce && labels.includes('bug')) {
        comment += `⚠️ **Suggestion:** For bug reports, please include steps to reproduce the issue.\n\n`;
    }

    if (!analysis.hasSamplesCode && labels.includes('enhancement')) {
        comment += `💡 **Tip:** Consider adding code examples or mockups to clarify the feature request.\n\n`;
    }

    comment += `*This issue has been automatically analyzed by MergeShip. Contributors can find more details on [MergeShip](https://mergeship.dev).*`;

    return comment;
}

// Helper functions
function extractKeywords(text: string): string[] {
    // Simple keyword extraction (can be enhanced with NLP)
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for']);
    const words = text.toLowerCase().match(/\b\w+\b/g) || [];
    return words
        .filter(w => w.length > 3 && !stopWords.has(w))
        .slice(0, 10);
}

function categorizeIssue(title: string, body: string): string {
    const text = (title + ' ' + body).toLowerCase();
    if (text.includes('bug') || text.includes('error')) return 'Bug Report';
    if (text.includes('feature') || text.includes('enhancement')) return 'Feature Request';
    if (text.includes('documentation') || text.includes('docs')) return 'Documentation';
    if (text.includes('question') || text.includes('help')) return 'Question';
    return 'Other';
}

function estimateEffort(body: string): number {
    // Simple heuristic - longer issues = more effort
    const wordCount = body.split(/\s+/).length;
    if (wordCount > 500) return 8;
    if (wordCount > 200) return 4;
    if (wordCount > 100) return 2;
    return 1;
}
