const rateLimit = require('express-rate-limit');

const rateLimiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX) || 500, // Increased default to 500
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        error: 'Too many requests from this IP, please try again after 15 minutes.',
    },
    skip: (req) => {
        // Skip rate limiting for health checks and development
        return req.path === '/api/health' || process.env.NODE_ENV === 'development';
    },
});

// Stricter limiter for scan creation
const scanLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: parseInt(process.env.SCAN_RATE_LIMIT_MAX) || 50, // Increased to 50
    message: { error: 'Scan limit reached. Maximum 10 scans per hour.' },
    skip: () => process.env.NODE_ENV === 'development'
});

module.exports = { rateLimiter, scanLimiter };
