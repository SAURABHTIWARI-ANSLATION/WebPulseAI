/**
 * WebPulse AI - AI Recommendation Engine
 * Uses Groq (Llama 3 70B) to generate exact React/Next.js code patches 
 * for the high-priority issues detected during the scan.
 */

const { Groq } = require('groq-sdk');

const RULE_DB = {
    // Fallback static rules if AI fails or no API key is provided
    'missing-title': { priority: 'P0', effort: 'low', impact: 'high', codeExample: `<title>Brand | Keyword</title>` },
    'csp': { priority: 'P0', effort: 'medium', impact: 'critical', codeExample: `// Helmet CSP\napp.use(helmet.contentSecurityPolicy({...}));` },
    'hsts': { priority: 'P0', effort: 'low', impact: 'high', codeExample: `add_header Strict-Transport-Security "max-age=31536000";` },
};

class AIEngine {
    /**
     * Generate AI recommendations from all detected issues
     * @param {{ seoIssues, performanceIssues, securityIssues }} allIssues
     */
    async generateRecommendations(allIssues) {
        const { seoIssues = [], performanceIssues = [], securityIssues = [] } = allIssues;
        const all = [
            ...seoIssues.map(i => ({ ...i, category: 'SEO' })),
            ...performanceIssues.map(i => ({ ...i, category: 'Performance' })),
            ...securityIssues.map(i => ({ ...i, category: 'Security' })),
        ];

        if (process.env.GROQ_API_KEY) {
            try {
                return await this._generateWithGroq(all);
            } catch (err) {
                console.error('Groq AI generation failed, falling back to rules:', err.message);
                return this._generateRuleBased(all);
            }
        }

        return this._generateRuleBased(all);
    }

    _generateRuleBased(issues) {
        const seen = new Set();
        const recommendations = [];

        const priorityOrder = ['critical', 'high', 'medium', 'low'];
        const sorted = [...issues].sort((a, b) => priorityOrder.indexOf(a.severity) - priorityOrder.indexOf(b.severity));

        for (const issue of sorted) {
            const key = `${issue.ruleId || issue.type}`;
            if (seen.has(key)) continue;
            seen.add(key);

            const extra = RULE_DB[issue.ruleId] || {};
            recommendations.push({
                category: issue.category,
                title: issue.name || issue.type,
                severity: issue.severity,
                priority: extra.priority || (issue.severity === 'critical' ? 'P0' : issue.severity === 'high' ? 'P1' : 'P2'),
                effort: extra.effort || 'medium',
                impact: extra.impact || issue.severity,
                explanation: issue.message || issue.description,
                fix: issue.fix || issue.recommendation,
                codeExample: extra.codeExample || null,
                affectedPages: issues.filter(i => (i.ruleId || i.type) === (issue.ruleId || issue.type)).length,
            });
        }

        return { recommendations, engine: 'rule-based', totalIssues: issues.length };
    }

    async _generateWithGroq(issues) {
        // Only send the top 4 most critical issues to the AI to save context/time
        const topIssues = issues
            .filter(i => i.severity === 'critical' || i.severity === 'high')
            .slice(0, 4)
            .map(i => ({ type: i.type || i.name, message: i.message || i.description, page: i.page }));

        if (topIssues.length === 0) return this._generateRuleBased(issues);

        const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

        const prompt = `You are an expert Staff Web Engineer. Review these website issues:
${JSON.stringify(topIssues, null, 2)}

For each distinct issue type, provide a JSON object with:
- title: The issue name
- explanation: A clear, expert explanation of why this matters
- fix: A 1-sentence instruction on how to fix it
- codeExample: Exact, copy-pasteable React, Next.js, or Nginx code to fix it. Keep code extremely concise.

Return ONLY a valid JSON array of these objects, nothing else. No markdown wrapping.`;

        const response = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'llama3-70b-8192',
            temperature: 0.2,
            max_tokens: 1500,
        });

        let aiRecs = [];
        try {
            const content = response.choices[0].message.content.trim();
            const jsonStr = content.startsWith('[') ? content : content.substring(content.indexOf('['), content.lastIndexOf(']') + 1);
            aiRecs = JSON.parse(jsonStr);
        } catch (err) {
            console.error('Failed to parse Groq JSON response, falling back to rule-based');
            return this._generateRuleBased(issues);
        }

        // Map AI output back to our format
        const finalRecs = aiRecs.map(rec => ({
            category: 'AI Analysis',
            title: rec.title,
            severity: 'high',
            priority: 'P0',
            effort: 'medium',
            impact: 'high',
            explanation: rec.explanation,
            fix: rec.fix,
            codeExample: rec.codeExample,
            affectedPages: 1
        }));

        // Append remaining non-AI rules for less critical items
        const ruleBase = this._generateRuleBased(issues.filter(i => !aiRecs.some(r => r.title.includes(i.type || i.name))));

        return {
            recommendations: [...finalRecs, ...ruleBase.recommendations].slice(0, 8),
            engine: 'llama3-70b'
        };
    }
}

module.exports = new AIEngine();
module.exports.AIEngine = AIEngine;
