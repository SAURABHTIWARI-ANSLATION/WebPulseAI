const axios = require('axios');
const https = require('https');
const { URL } = require('url');

/**
 * WebPulse AI - Security Scanner
 * Checks HTTP security headers and basic TLS configuration.
 */

const SECURITY_HEADERS = [
    {
        id: 'csp',
        header: 'content-security-policy',
        name: 'Content-Security-Policy',
        severity: 'critical',
        description: 'Prevents XSS and data injection attacks.',
        fix: 'Add Content-Security-Policy header. Start with: default-src \'self\'',
    },
    {
        id: 'hsts',
        header: 'strict-transport-security',
        name: 'Strict-Transport-Security',
        severity: 'high',
        description: 'Forces HTTPS connections.',
        fix: 'Add: Strict-Transport-Security: max-age=31536000; includeSubDomains; preload',
        validate: (value) => {
            const maxAge = value.match(/max-age=(\d+)/)?.[1];
            return maxAge && parseInt(maxAge) >= 31536000;
        },
    },
    {
        id: 'xfo',
        header: 'x-frame-options',
        name: 'X-Frame-Options',
        severity: 'high',
        description: 'Prevents clickjacking attacks.',
        fix: 'Add: X-Frame-Options: DENY (or SAMEORIGIN)',
    },
    {
        id: 'xcto',
        header: 'x-content-type-options',
        name: 'X-Content-Type-Options',
        severity: 'medium',
        description: 'Prevents MIME-type sniffing.',
        fix: 'Add: X-Content-Type-Options: nosniff',
    },
    {
        id: 'rp',
        header: 'referrer-policy',
        name: 'Referrer-Policy',
        severity: 'low',
        description: 'Controls referrer information sent with requests.',
        fix: 'Add: Referrer-Policy: strict-origin-when-cross-origin',
    },
    {
        id: 'pp',
        header: 'permissions-policy',
        name: 'Permissions-Policy',
        severity: 'medium',
        description: 'Controls browser feature access.',
        fix: 'Add: Permissions-Policy: camera=(), microphone=(), geolocation=()',
    },
];

class SecurityScanner {
    async scan(url) {
        const issues = [];
        const checks = [];
        let httpsEnabled = false;

        try {
            const parsedUrl = new URL(url);
            httpsEnabled = parsedUrl.protocol === 'https:';

            const response = await axios.get(url, {
                timeout: 10000,
                maxRedirects: 5,
                headers: { 'User-Agent': 'WebPulseSecurityBot/1.0' },
                validateStatus: () => true,
                httpsAgent: new https.Agent({ rejectUnauthorized: false }), // allow self-signed for scanning
            });

            const headers = response.headers;

            for (const rule of SECURITY_HEADERS) {
                const headerValue = headers[rule.header];
                let status, note;

                if (!headerValue) {
                    status = 'missing';
                    issues.push({
                        type: 'Missing Security Header',
                        name: rule.name,
                        severity: rule.severity,
                        description: rule.description,
                        fix: rule.fix,
                        page: url,
                    });
                } else if (rule.validate && !rule.validate(headerValue)) {
                    status = 'weak';
                    note = `Value: ${headerValue.substring(0, 80)}`;
                    issues.push({
                        type: 'Weak Security Header',
                        name: rule.name,
                        severity: 'medium',
                        description: `${rule.name} is present but not configured optimally.`,
                        fix: rule.fix,
                        page: url,
                    });
                } else {
                    status = 'present';
                }

                checks.push({ id: rule.id, name: rule.name, status, note, value: headerValue?.substring(0, 120) });
            }

            // HTTPS check
            if (!httpsEnabled) {
                issues.push({ type: 'No HTTPS', severity: 'critical', description: 'Website is served over HTTP, not HTTPS.', fix: 'Install an SSL certificate and redirect all HTTP traffic to HTTPS.', page: url });
            }

            checks.push({ id: 'https', name: 'HTTPS Enabled', status: httpsEnabled ? 'present' : 'missing' });

        } catch (err) {
            issues.push({ type: 'Scan Error', severity: 'high', description: `Failed to scan: ${err.message}`, fix: 'Ensure the URL is accessible.', page: url });
        }

        const passed = checks.filter(c => c.status === 'present').length;
        const score = Math.round((passed / (checks.length || 1)) * 100);

        return { score, checks, issues, httpsEnabled };
    }
}

module.exports = new SecurityScanner();
module.exports.SecurityScanner = SecurityScanner;
