/**
 * WebPulse AI - SEO Analysis Engine
 * Analyzes crawled pages for SEO issues and assigns severity levels.
 */

const SEVERITY = { CRITICAL: 'critical', HIGH: 'high', MEDIUM: 'medium', LOW: 'low', INFO: 'info' };

const RULES = [
    {
        id: 'missing-title',
        name: 'Missing Title Tag',
        severity: SEVERITY.CRITICAL,
        check: (page) => !page.title,
        message: (page) => `Page ${page.url} has no <title> tag`,
        fix: 'Add a descriptive <title> tag (50-60 characters) containing the primary keyword.',
    },
    {
        id: 'title-too-long',
        name: 'Title Tag Too Long',
        severity: SEVERITY.MEDIUM,
        check: (page) => page.title && page.title.length > 60,
        message: (page) => `Title is ${page.title.length} characters (max 60)`,
        fix: 'Shorten the title to under 60 characters. Keep the primary keyword near the beginning.',
    },
    {
        id: 'title-too-short',
        name: 'Title Tag Too Short',
        severity: SEVERITY.LOW,
        check: (page) => page.title && page.title.length < 20 && page.title.length > 0,
        message: (page) => `Title is only ${page.title.length} characters (min 20)`,
        fix: 'Expand the title to be more descriptive (20-60 characters).',
    },
    {
        id: 'missing-meta-description',
        name: 'Missing Meta Description',
        severity: SEVERITY.HIGH,
        check: (page) => !page.metaDescription,
        message: () => 'Page is missing a meta description',
        fix: 'Add <meta name="description" content="..."> with 120-160 characters summarizing the page.',
    },
    {
        id: 'meta-description-too-long',
        name: 'Meta Description Too Long',
        severity: SEVERITY.MEDIUM,
        check: (page) => page.metaDescription && page.metaDescription.length > 160,
        message: (page) => `Meta description is ${page.metaDescription.length} characters (max 160)`,
        fix: 'Shorten the meta description to 120-160 characters.',
    },
    {
        id: 'missing-h1',
        name: 'Missing H1 Tag',
        severity: SEVERITY.HIGH,
        check: (page) => !page.h1,
        message: () => 'Page has no H1 heading',
        fix: 'Add a single H1 tag containing the primary page keyword.',
    },
    {
        id: 'broken-link',
        name: 'Broken Link (4xx)',
        severity: SEVERITY.CRITICAL,
        check: (page) => page.statusCode >= 400 && page.statusCode < 500,
        message: (page) => `Page returns HTTP ${page.statusCode}`,
        fix: 'Update or remove links pointing to this URL.',
    },
    {
        id: 'server-error',
        name: 'Server Error (5xx)',
        severity: SEVERITY.CRITICAL,
        check: (page) => page.statusCode >= 500,
        message: (page) => `Page returns HTTP ${page.statusCode} (server error)`,
        fix: 'Investigate server-side errors on this page.',
    },
    {
        id: 'missing-image-alt',
        name: 'Images Missing Alt Text',
        severity: SEVERITY.HIGH,
        check: (page) => page.images && page.images.some(img => !img.alt),
        message: (page) => `${page.images.filter(i => !i.alt).length} images have no alt attribute`,
        fix: 'Add descriptive alt attributes to all images. Use empty alt="" for decorative images.',
    },
    {
        id: 'slow-page',
        name: 'Slow Page Load',
        severity: SEVERITY.MEDIUM,
        check: (page) => page.loadTimeMs > 3000,
        message: (page) => `Page took ${(page.loadTimeMs / 1000).toFixed(1)}s to load`,
        fix: 'Optimize images, compress assets, and consider CDN delivery.',
    },
    {
        id: 'thin-content',
        name: 'Thin Content',
        severity: SEVERITY.LOW,
        check: (page) => page.wordCount < 300,
        message: (page) => `Page only has ~${page.wordCount} words`,
        fix: 'Add more meaningful content. Pages with fewer than 300 words may struggle to rank.',
    },
];

class SEOAnalyzer {
    /**
     * Analyze crawled pages and return issue list
     * @param {Array} pages - Array of crawl results
     * @returns {{ issues: SEOIssue[], score: number }}
     */
    analyze(pages) {
        const issues = [];

        for (const page of pages) {
            for (const rule of RULES) {
                if (rule.check(page)) {
                    issues.push({
                        ruleId: rule.id,
                        type: rule.name,
                        severity: rule.severity,
                        page: page.url,
                        message: rule.message(page),
                        fix: rule.fix,
                    });
                }
            }
        }

        const score = this._calculateScore(issues, pages.length);
        return { issues, score };
    }

    _calculateScore(issues, pageCount) {
        if (pageCount === 0) return 0;

        const weights = { critical: 20, high: 10, medium: 5, low: 2, info: 0 };
        const maxPenalty = pageCount * 40; // Max expected penalty
        const penalty = issues.reduce((sum, issue) => sum + (weights[issue.severity] || 0), 0);
        const score = Math.max(0, Math.round(100 - (penalty / maxPenalty) * 100));
        return Math.min(100, score);
    }
}

module.exports = new SEOAnalyzer();
module.exports.SEOAnalyzer = SEOAnalyzer;
