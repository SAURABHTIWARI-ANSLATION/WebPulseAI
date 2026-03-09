const axios = require('axios');
const cheerio = require('cheerio');
const puppeteer = require('puppeteer');
const { URL } = require('url');

/**
 * WebPulse AI - Website Crawler Engine (Phase 1 Upgraded)
 * Now supports an optional Puppeteer mode to render JS-heavy SPAs
 * before extracting links and content.
 */
class CrawlerEngine {
    constructor({ maxPages = 50, maxDepth = 3, timeout = 15000, useJsRendering = false } = {}) {
        this.maxPages = maxPages;
        this.maxDepth = maxDepth;
        this.timeout = timeout;
        this.useJsRendering = useJsRendering;
    }

    async crawl(baseUrl) {
        const base = new URL(baseUrl);
        const visited = new Set();
        const queue = [{ url: baseUrl, depth: 0 }];
        const results = [];

        console.log(`🕷️  Starting crawl: ${baseUrl} (JS Render: ${this.useJsRendering})`);

        let browser = null;
        if (this.useJsRendering) {
            browser = await puppeteer.launch({
                headless: 'new',
                args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
            });
        }

        try {
            while (queue.length > 0 && results.length < this.maxPages) {
                const { url, depth } = queue.shift();
                const normalized = this._normalize(url);

                if (visited.has(normalized)) continue;
                if (depth > this.maxDepth) continue;
                visited.add(normalized);

                try {
                    let pageData;
                    if (this.useJsRendering && browser) {
                        pageData = await this._fetchPageWithJS(browser, normalized);
                    } else {
                        pageData = await this._fetchPageStatic(normalized);
                    }

                    pageData.depth = depth;
                    results.push(pageData);

                    for (const link of pageData.links) {
                        try {
                            const linkUrl = new URL(link);
                            if (linkUrl.hostname === base.hostname && !visited.has(linkUrl.href)) {
                                queue.push({ url: linkUrl.href, depth: depth + 1 });
                            }
                        } catch { } // ignore
                    }

                    console.log(`  ✅ [${depth}] ${normalized} — ${pageData.statusCode || 'JS-Render'}`);
                } catch (err) {
                    console.warn(`  ❌ [${depth}] ${normalized} — ${err.message}`);
                    results.push({ url: normalized, depth, error: err.message, statusCode: 0 });
                }
            }
        } finally {
            if (browser) await browser.close();
        }

        console.log(`🏁 Crawl complete: ${results.length} pages`);
        return results;
    }

    async _fetchPageStatic(url) {
        const start = Date.now();
        const response = await axios.get(url, {
            timeout: this.timeout,
            maxRedirects: 5,
            headers: { 'User-Agent': 'WebPulseBot/1.0', 'Accept': 'text/html' },
            validateStatus: () => true,
        });

        const loadTimeMs = Date.now() - start;
        return this._parseHtml(response.data || '', url, response.status, loadTimeMs, response.headers['content-type']);
    }

    async _fetchPageWithJS(browser, url) {
        const page = await browser.newPage();
        try {
            await page.setViewport({ width: 1280, height: 800 });
            const start = Date.now();

            // Wait for network to be mostly idle (good for SPAs)
            const response = await page.goto(url, { waitUntil: 'networkidle2', timeout: this.timeout });
            const loadTimeMs = Date.now() - start;

            const html = await page.content();
            const status = response ? response.status() : 200;
            const contentType = response ? response.headers()['content-type'] : 'text/html';

            return this._parseHtml(html, url, status, loadTimeMs, contentType);
        } finally {
            await page.close();
        }
    }

    _parseHtml(html, url, statusCode, loadTimeMs, contentType) {
        const $ = cheerio.load(html);
        const links = [];
        $('a[href]').each((_, el) => {
            try {
                const href = $(el).attr('href');
                if (href && !href.startsWith('#') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
                    links.push(new URL(href, url).href);
                }
            } catch { }
        });

        const images = [];
        $('img').each((_, el) => images.push({ src: $(el).attr('src'), alt: $(el).attr('alt') }));

        return {
            url,
            statusCode,
            loadTimeMs,
            title: $('title').text().trim(),
            metaDescription: $('meta[name="description"]').attr('content') || '',
            h1: $('h1').first().text().trim(),
            h2Count: $('h2').length,
            wordCount: $('body').text().replace(/\s+/g, ' ').trim().split(' ').length,
            links: [...new Set(links)],
            images,
            canonical: $('link[rel="canonical"]').attr('href') || '',
            contentType: contentType || '',
            bodySize: html.length,
        };
    }

    _normalize(url) {
        try {
            const u = new URL(url);
            u.hash = '';
            return u.href.replace(/\/$/, '');
        } catch {
            return url;
        }
    }
}

module.exports = new CrawlerEngine();
module.exports.CrawlerEngine = CrawlerEngine;
