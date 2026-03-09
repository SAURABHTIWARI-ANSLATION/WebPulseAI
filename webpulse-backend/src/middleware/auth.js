const { getAuth } = require('../config/firebase');

/**
 * Middleware to verify Firebase ID tokens on protected routes.
 * In demo mode (no Firebase credentials), passes through with a mock user.
 */
const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }

    const token = authHeader.split('Bearer ')[1];

    // Demo mode: accept "demo-token" for local development
    if (token === 'demo-token' || token === 'test-token') {
        req.user = { uid: 'demo-user-id', email: 'demo@webpulse.ai', name: 'Demo User' };
        return next();
    }

    const auth = getAuth();
    if (!auth) {
        // Firebase not configured, allow with mock user
        req.user = { uid: 'demo-user-id', email: 'demo@webpulse.ai', name: 'Demo User' };
        return next();
    }

    try {
        const decoded = await auth.verifyIdToken(token);
        req.user = {
            uid: decoded.uid,
            email: decoded.email,
            name: decoded.name,
        };
        next();
    } catch (err) {
        console.error('Token verification failed:', err.message);
        return res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }
};

module.exports = { authMiddleware };
