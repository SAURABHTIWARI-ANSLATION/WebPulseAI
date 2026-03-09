const { getFirestore } = require('../config/firebase');

const issueController = {
    async list(req, res) {
        const { scanId } = req.params;
        const { type, severity } = req.query; // type is 'SEO', 'Performance', etc.
        const db = getFirestore();

        if (!db) return res.json({ issues: [], total: 0 }); // In-memory fallback

        try {
            const doc = await db.collection('scans').doc(scanId).get();
            if (!doc.exists) return res.status(404).json({ error: 'Scan not found' });

            const scanData = doc.data();
            let issues = scanData.issues || [];
            const aiRecs = scanData.recommendations || [];

            // Merge AI recommendations into the standard issues for rich UI
            const recMap = {};
            for (const r of aiRecs) {
                recMap[r.title] = r;
            }

            issues = issues.map(issue => {
                const match = recMap[issue.type] || recMap[issue.name];
                if (match) {
                    return {
                        ...issue,
                        fix: match.fix || issue.fix,
                        codeExample: match.codeExample || issue.codeExample,
                        priority: match.priority,
                        effort: match.effort,
                        impact: match.impact,
                    };
                }
                return issue;
            });

            // Filter
            if (type) issues = issues.filter(i => i.category === type);
            if (severity) issues = issues.filter(i => i.severity === severity);

            res.json({ issues, total: issues.length });
        } catch (err) {
            console.error('Error fetching issues:', err);
            res.status(500).json({ error: 'Failed to fetch issues' });
        }
    },

    async summary(req, res) {
        // ... unused in current frontend logic but keeping stub
        res.json({ summary: { total: 0 } });
    },
};

module.exports = issueController;
