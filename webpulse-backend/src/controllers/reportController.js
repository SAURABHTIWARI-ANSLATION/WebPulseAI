const { getFirestore } = require('../config/firebase');
const reportGenerator = require('../engines/report/reportGenerator');
const puppeteer = require('puppeteer');

const inMemoryReports = new Map();

const reportController = {
    async get(req, res) {
        const { scanId } = req.params;
        const db = getFirestore();
        if (!db) {
            const report = inMemoryReports.get(scanId);
            if (!report) return res.status(404).json({ error: 'Report not found' });
            return res.json({ report });
        }
        const doc = await db.collection('reports').doc(scanId).get();
        if (!doc.exists) return res.status(404).json({ error: 'Report not found' });
        res.json({ report: { id: doc.id, ...doc.data() } });
    },

    async generate(req, res) {
        const { scanId } = req.params;
        const report = await reportGenerator.generate(scanId);
        const db = getFirestore();
        if (!db) {
            inMemoryReports.set(scanId, report);
        } else {
            await db.collection('reports').doc(scanId).set(report);
        }
        res.json({ report });
    },

    async downloadPdf(req, res) {
        const { scanId } = req.params;
        const db = getFirestore();
        let report;

        if (!db) {
            report = inMemoryReports.get(scanId);
        } else {
            const doc = await db.collection('reports').doc(scanId).get();
            if (doc.exists) report = doc.data();
        }

        if (!report) return res.status(404).json({ error: 'Report not found' });

        // Generate HTML Template
        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; margin: 40px; }
                    .header { text-align: center; border-bottom: 2px solid #6366f1; padding-bottom: 20px; margin-bottom: 30px; }
                    .header h1 { color: #111827; margin: 0; font-size: 28px; }
                    .header p { color: #6b7280; font-size: 14px; margin-top: 5px; }
                    .grid { display: flex; justify-content: space-between; margin-bottom: 40px; }
                    .box { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; width: 22%; text-align: center; }
                    .box.primary { background: #eff6ff; border-color: #bfdbfe; }
                    .box h3 { margin: 0; font-size: 14px; color: #4b5563; text-transform: uppercase; }
                    .box .score { font-size: 32px; font-weight: bold; margin-top: 10px; color: #111827; }
                    h2 { color: #1f2937; border-bottom: 1px solid #e5e7eb; padding-bottom: 10px; margin-top: 40px; }
                    .issue { border-left: 4px solid #ef4444; background: #fff1f2; padding: 12px 16px; margin-bottom: 10px; border-radius: 4px; }
                    .issue.high { border-color: #f97316; background: #fff7ed; }
                    .issue.medium { border-color: #f59e0b; background: #fffbeb; }
                    .issue strong { color: #111827; display: block; margin-bottom: 4px; }
                    .issue p { margin: 0; font-size: 14px; color: #4b5563; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>WebPulse Audit Report</h1>
                    <p>Generated on ${new Date().toLocaleDateString()}</p>
                </div>
                
                <div class="grid">
                    <div class="box primary">
                        <h3>Overall Health</h3>
                        <div class="score" style="color: #6366f1;">${report.overallScore}/100</div>
                    </div>
                    <div class="box">
                        <h3>SEO</h3>
                        <div class="score">${report.scores.seo}/100</div>
                    </div>
                    <div class="box">
                        <h3>Performance</h3>
                        <div class="score">${report.scores.performance}/100</div>
                    </div>
                    <div class="box">
                        <h3>Security</h3>
                        <div class="score">${report.scores.security}/100</div>
                    </div>
                </div>

                <h2>Critical & High Issues (${(report.summary?.critical || 0) + (report.summary?.high || 0)})</h2>
                ${report.issues.filter(i => i.severity === 'critical' || i.severity === 'high').map(issue => `
                    <div class="issue ${issue.severity}">
                        <strong>[${issue.category}] ${issue.type}</strong>
                        <p>${issue.description || issue.message}</p>
                    </div>
                `).join('') || '<p style="color: #10b981;">No critical or high issues found. Great job!</p>'}
            </body>
            </html>
        `;

        let browser;
        try {
            browser = await puppeteer.launch({
                headless: "new",
                args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
            });
            const page = await browser.newPage();
            await page.setContent(html, { waitUntil: 'networkidle0' });

            const pdfBuffer = await page.pdf({
                format: 'A4',
                printBackground: true,
                margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' }
            });

            res.set({
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="webpulse-report-${scanId}.pdf"`,
                'Content-Length': pdfBuffer.length
            });

            res.end(pdfBuffer);
        } catch (error) {
            console.error('PDF Generation failed:', error);
            res.status(500).json({ error: 'Failed to generate PDF report' });
        } finally {
            if (browser) await browser.close();
        }
    }
};

module.exports = reportController;
