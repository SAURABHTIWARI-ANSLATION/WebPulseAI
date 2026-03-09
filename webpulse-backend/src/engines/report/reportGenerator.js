/**
 * WebPulse AI - Report Generator
 * Produces a structured scan report from all analyzer results.
 */
class ReportGenerator {
    generate(scanId, { pages = [], seoResult = {}, perfResult = {}, secResult = {}, aiResult = {} } = {}) {
        const now = new Date().toISOString();

        const overallScore = Math.round(
            (((seoResult.score || 0) + (perfResult.score || 0) + (secResult.score || 0)) / 3)
        );

        const allIssues = [
            ...(seoResult.issues || []).map(i => ({ ...i, category: 'SEO' })),
            ...(perfResult.issues || []).map(i => ({ ...i, category: 'Performance' })),
            ...(secResult.issues || []).map(i => ({ ...i, category: 'Security' })),
        ];

        const summary = {
            totalIssues: allIssues.length,
            critical: allIssues.filter(i => i.severity === 'critical').length,
            high: allIssues.filter(i => i.severity === 'high').length,
            medium: allIssues.filter(i => i.severity === 'medium').length,
            low: allIssues.filter(i => i.severity === 'low').length,
        };

        return {
            id: scanId,
            generatedAt: now,
            overallScore,
            scores: {
                seo: seoResult.score || 0,
                performance: perfResult.score || 0,
                security: secResult.score || 0,
            },
            summary,
            pagesAnalyzed: pages.length,
            issues: allIssues,
            recommendations: aiResult.recommendations || [],
            performanceMetrics: perfResult.metrics || {},
            securityChecks: secResult.checks || [],
        };
    }
}

module.exports = new ReportGenerator();
module.exports.ReportGenerator = ReportGenerator;
