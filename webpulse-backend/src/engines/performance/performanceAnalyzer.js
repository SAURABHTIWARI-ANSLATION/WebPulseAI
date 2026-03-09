const puppeteer = require('puppeteer');

/**
 * WebPulse AI - Performance Analyzer (Phase 1)
 * Uses Puppeteer to run headless Chrome and capture real Core Web Vitals
 * (LCP, FCP) instead of math estimates.
 */
class PerformanceAnalyzer {
    /**
     * Analyze performance of crawled pages
     * @param {Array} pages - Crawl result pages
     * @returns {{ score: number, metrics: object, issues: PerformanceIssue[] }}
     */
    async analyze(pages) {
        // To save time/resources on large sites, we only run real Puppeteer 
        // profiling on the top 3 most important pages (or just the homepage)
        const pagesToProfile = pages.slice(0, 3);
        const issues = [];
        const metricsList = [];

        console.log(`⏱️ Running real browser profiling on ${pagesToProfile.length} pages...`);

        let browser;
        try {
            browser = await puppeteer.launch({
                headless: 'new',
                args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
            });

            for (const page of pagesToProfile) {
                const result = await this._profilePage(browser, page);
                metricsList.push(result);
                issues.push(...result.issues);
            }
        } catch (err) {
            console.error('Puppeteer profiling failed:', err.message);
            // Fallback to old heuristic logic if Puppeteer fails
            for (const page of pages) {
                const fb = this._fallbackMetrics(page);
                metricsList.push(fb);
                issues.push(...fb.issues);
            }
        } finally {
            if (browser) await browser.close();
        }

        // Aggregate metrics
        const avg = (arr) => arr.length ? Math.round(arr.reduce((s, v) => s + v, 0) / arr.length) : 0;
        const metrics = {
            avgLoadTimeMs: avg(metricsList.map(m => m.loadTimeMs)),
            avgBodySizeKB: avg(metricsList.map(m => m.bodySizeKB)),
            avgLCPMs: avg(metricsList.map(m => m.lcpMs).filter(v => v > 0)),
            avgFCPMs: avg(metricsList.map(m => m.fcpMs).filter(v => v > 0)),
            totalPages: pages.length,
            slowPages: metricsList.filter(m => m.loadTimeMs > 3000).length,
            heavyPages: metricsList.filter(m => m.bodySizeKB > 500).length,
        };

        const score = this._calculateScore(metrics, issues);
        return { score, metrics, issues };
    }

    async _profilePage(browser, pageData) {
        const page = await browser.newPage();
        const issues = [];

        let lcpMs = 0;
        let fcpMs = 0;

        try {
            // Emulate a standard desktop
            await page.setViewport({ width: 1280, height: 800 });

            // Evaluate performance API inside the page
            page.on('console', msg => {
                try {
                    const data = JSON.parse(msg.text());
                    if (data.type === 'LCP') lcpMs = data.value;
                    if (data.type === 'FCP') fcpMs = data.value;
                } catch { } // ignore normal logs
            });

            // Start navigating and inject observers
            await page.goto(pageData.url, { waitUntil: 'networkidle2', timeout: 15000 });

            await page.evaluate(() => {
                // FCP Observer
                new PerformanceObserver((entryList) => {
                    const entries = entryList.getEntriesByName('first-contentful-paint');
                    if (entries.length > 0) {
                        console.log(JSON.stringify({ type: 'FCP', value: entries[0].startTime }));
                    }
                }).observe({ type: 'paint', buffered: true });

                // LCP Observer
                new PerformanceObserver((entryList) => {
                    const entries = entryList.getEntries();
                    if (entries.length > 0) {
                        const lastEntry = entries[entries.length - 1];
                        console.log(JSON.stringify({ type: 'LCP', value: lastEntry.startTime }));
                    }
                }).observe({ type: 'largest-contentful-paint', buffered: true });
            });

            // Wait a tiny bit for LCP to settle
            await new Promise(r => setTimeout(r, 1000));

            const bodySizeKB = Math.round((pageData.bodySize || 0) / 1024);
            const loadTimeMs = lcpMs || pageData.loadTimeMs || 0;

            // Issue generation based on REAL metrics
            if (lcpMs > 2500) {
                issues.push({
                    page: pageData.url,
                    type: 'Slow LCP (Core Web Vitals)',
                    severity: lcpMs > 4000 ? 'critical' : 'high',
                    metric: 'LCP',
                    value: `${(lcpMs / 1000).toFixed(2)}s`,
                    recommendation: 'Optimize the largest contentful element (usually a hero image or text block). Use Next-gen formats and priority hints.'
                });
            }

            if (fcpMs > 1800) {
                issues.push({
                    page: pageData.url,
                    type: 'Slow FCP (First Contentful Paint)',
                    severity: fcpMs > 3000 ? 'high' : 'medium',
                    metric: 'FCP',
                    value: `${(fcpMs / 1000).toFixed(2)}s`,
                    recommendation: 'Reduce server response time (TTFB), eliminate render-blocking resources.'
                });
            }

            if (bodySizeKB > 1000) {
                issues.push({ page: pageData.url, type: 'Heavy Page', severity: 'high', metric: 'Page Size', value: `${bodySizeKB}KB`, recommendation: 'Enable GZIP/Brotli compression, reduce resource sizes' });
            }

            return {
                url: pageData.url,
                loadTimeMs,
                bodySizeKB,
                lcpMs,
                fcpMs,
                estimatedLCP: `${(lcpMs / 1000).toFixed(2)}s`,
                estimatedFCP: `${(fcpMs / 1000).toFixed(2)}s`,
                issues,
            };

        } catch (err) {
            console.warn(`  ↳ Profiling fail on ${pageData.url}: ${err.message}`);
            return this._fallbackMetrics(pageData);
        } finally {
            await page.close();
        }
    }

    _fallbackMetrics(page) {
        const issues = [];
        const bodySizeKB = Math.round((page.bodySize || 0) / 1024);
        const loadTimeMs = page.loadTimeMs || 0;

        // Old heuristic
        const estimatedLCP = loadTimeMs * 0.8;
        const estimatedFCP = loadTimeMs * 0.4;

        if (loadTimeMs > 4000) {
            issues.push({ page: page.url, type: 'Very Slow Load', severity: 'critical', metric: 'Load Time', value: `${(loadTimeMs / 1000).toFixed(1)}s`, recommendation: 'Reduce server response time, use CDN, enable compression' });
        }

        return {
            url: page.url,
            loadTimeMs,
            bodySizeKB,
            lcpMs: estimatedLCP,
            fcpMs: estimatedFCP,
            estimatedLCP: `${(estimatedLCP / 1000).toFixed(1)}s`,
            estimatedFCP: `${(estimatedFCP / 1000).toFixed(1)}s`,
            issues,
        };
    }

    _calculateScore(metrics, issues) {
        let score = 100;
        const weights = { critical: 20, high: 10, medium: 4, low: 1 };
        const penalty = issues.reduce((s, i) => s + (weights[i.severity] || 0), 0);

        // Use real LCP if available
        const evalTime = metrics.avgLCPMs || metrics.avgLoadTimeMs;

        if (evalTime > 4000) score -= 30;
        else if (evalTime > 2500) score -= 15;
        else if (evalTime > 1500) score -= 5;

        return Math.max(0, Math.min(100, score - Math.min(penalty, 50)));
    }
}

module.exports = new PerformanceAnalyzer();
module.exports.PerformanceAnalyzer = PerformanceAnalyzer;
