const { getFirestore } = require('../config/firebase');

/**
 * Middleware to enforce Workspace Multi-tenant isolation and RBAC.
 * Expects authMiddleware to have run first (req.user must exist).
 * Looks for 'x-workspace-id' header. If present, validates access.
 */
const workspaceAuth = async (req, res, next) => {
    const workspaceId = req.headers['x-workspace-id'];

    if (!workspaceId) {
        return res.status(400).json({ error: 'Missing x-workspace-id header. Multi-tenant API requires workspace scope.' });
    }

    const { uid } = req.user;
    const db = getFirestore();

    if (!db) {
        // Mock success for in-memory mode
        req.workspaceId = workspaceId;
        req.workspaceRole = 'owner';
        return next();
    }

    try {
        const wsDoc = await db.collection('workspaces').doc(workspaceId).get();
        if (!wsDoc.exists) {
            return res.status(404).json({ error: 'Workspace not found' });
        }

        const wsData = wsDoc.data();

        // Check if user is a member
        if (!wsData.memberIds || !wsData.memberIds.includes(uid)) {
            return res.status(403).json({ error: 'Forbidden: You do not have access to this workspace.' });
        }

        // Attach workspace scope to request
        req.workspaceId = workspaceId;
        req.workspaceRole = wsData.members[uid]?.role || 'viewer';

        next();
    } catch (err) {
        console.error('Workspace Auth Error:', err);
        res.status(500).json({ error: 'Internal server error verifying workspace access' });
    }
};

module.exports = { workspaceAuth };
