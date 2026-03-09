const crawler = require('../engines/crawler/crawlerEngine');
const seoAnalyzer = require('../engines/seo/seoAnalyzer');
const performanceAnalyzer = require('../engines/performance/performanceAnalyzer');
const securityScanner = require('../engines/security/securityScanner');
const aiEngine = require('../engines/ai/aiEngine');
const reportGenerator = require('../engines/report/reportGenerator');
const sseManager = require('../utils/sseManager');
const emailService = require('../services/emailService');

/**
 * WebPulse AI - Scan Worker
 * Orchestrates the full scan pipeline:
 * Crawl → SEO → Performance → Security → AI → Report
 */
const scanWorker = {
    async runScan(scanId, url, db, inMemoryScans) {
        const updateScan = async (data) => {
            if (db) {
                await db.collection('scans').doc(scanId).update(data);
            } else if (inMemoryScans) {
                const current = inMemoryScans.get(scanId) || {};
                inMemoryScans.set(scanId, { ...current, ...data });
            }
        };

        const emit = (type, text, val = '', msgType = 'muted') => {
            sseManager.emit(`scan:${scanId}`, { type, text, val, msgType });
        };

        try {
            console.log(`\n🔍 Starting scan [${scanId}] → ${url}`);
            await updateScan({ status: 'crawling', startedAt: new Date().toISOString() });
            emit('progress', `↳ Crawling ${url} ...`, '', 'muted');

            // Step 1: Crawl
            const pages = await crawler.crawl(url);
            await updateScan({ status: 'analyzing', pagesFound: pages.length });

            // Step 2: Analyze in parallel
            console.log(`📊 Analyzing ${pages.length} pages...`);
            const [seoResult, perfResult, secResult] = await Promise.all([
                Promise.resolve(seoAnalyzer.analyze(pages)),
                Promise.resolve(performanceAnalyzer.analyze(pages)),
                securityScanner.scan(url),
            ]);

            emit('progress', `✓ Analysis complete`, `Found ${seoResult.issues.length + perfResult.issues.length + secResult.issues.length} issues`, 'ok');
            emit('progress', `↳ Generating AI Code Patches via Llama 3 ...`, '', 'warn');

            await updateScan({ status: 'generating_report' });

            // Step 3: AI recommendations
            const aiResult = await aiEngine.generateRecommendations({
                seoIssues: seoResult.issues,
                performanceIssues: perfResult.issues,
                securityIssues: secResult.issues,
            });
            emit('progress', `✓ AI Analysis complete`, `${aiResult.recommendations.length} patches ready`, 'ok');
            emit('progress', `↳ Finalizing report ...`, '', 'muted');

            // Step 4: Generate report
            const report = reportGenerator.generate(scanId, { pages, seoResult, perfResult, secResult, aiResult });

            // Step 5: Save results
            const completedData = {
                status: 'completed',
                completedAt: new Date().toISOString(),
                scores: report.scores,
                overallScore: report.overallScore,
                summary: report.summary,
                pagesAnalyzed: pages.length,
                issues: report.issues,
                recommendations: report.recommendations,
                performanceMetrics: report.performanceMetrics,
                securityChecks: report.securityChecks,
            };

            await updateScan(completedData);

            if (db) {
                await db.collection('reports').doc(scanId).set(report);

                // Update the website with the latest scan data
                try {
                    const scanDoc = await db.collection('scans').doc(scanId).get();
                    if (scanDoc.exists && scanDoc.data().websiteId) {
                        const scanData = scanDoc.data();

                        await db.collection('websites').doc(scanData.websiteId).update({
                            lastScannedAt: new Date().toISOString(),
                            scores: report.scores || { seo: 0, performance: 0, security: 0, overall: 0 }
                        });

                        // ✉️ EMAIL ALERT LOGIC
                        // If this was an automated scan AND the score is less than 80, send an alert
                        if (scanData.type === 'automated' && report.overallScore < 80) {
                            // Get user email
                            const userDoc = await db.collection('users').doc(scanData.userId).get();
                            if (userDoc.exists && userDoc.data().email) {
                                await emailService.sendScanAlertEmail(userDoc.data().email, {
                                    id: scanId,
                                    url: url,
                                    overallScore: report.overallScore,
                                    summary: report.summary,
                                    scores: report.scores
                                });
                            }
                        }
                    }
                } catch (updateErr) {
                    console.error('Failed to update website stats after scan:', updateErr.message);
                }
            }

            console.log(`✅ Scan [${scanId}] complete — Score: ${report.overallScore}/100`);
            emit('progress', `✓ Scan complete`, `Score: ${report.overallScore}/100`, 'ok');
            emit('complete', 'Finished', '', 'ok');
            return report;

        } catch (err) {
            console.error(`❌ Scan [${scanId}] failed:`, err.message);
            emit('progress', `❌ Scan failed`, err.message, 'warn');
            emit('error', 'Failed', '', 'warn');
            await updateScan({
                status: 'failed',
                error: err.message,
                completedAt: new Date().toISOString(),
            });
            throw err;
        }
    },
};

module.exports = scanWorker;
