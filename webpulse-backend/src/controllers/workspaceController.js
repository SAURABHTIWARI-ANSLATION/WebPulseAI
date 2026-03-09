const { v4: uuidv4 } = require('uuid');
const { getFirestore } = require('../config/firebase');

const inMemoryWorkspaces = new Map();

// Helper to get or create default workspace for a user
const getOrCreateDefaultWorkspace = async (userId, userEmail, userName) => {
    const db = getFirestore();
    const defaultName = `${userName ? userName.split(' ')[0] + "'s" : "My"} Workspace`;

    if (!db) {
        let ws = Array.from(inMemoryWorkspaces.values()).find(w => w.ownerId === userId && w.isDefault);
        if (!ws) {
            ws = { id: uuidv4(), name: defaultName, ownerId: userId, isDefault: true, members: [{ userId, email: userEmail, role: 'owner' }] };
            inMemoryWorkspaces.set(ws.id, ws);
        }
        return ws;
    }

    const snap = await db.collection('workspaces').where('ownerId', '==', userId).where('isDefault', '==', true).limit(1).get();
    if (!snap.empty) {
        return { id: snap.docs[0].id, ...snap.docs[0].data() };
    }

    const ws = {
        name: defaultName,
        ownerId: userId,
        isDefault: true,
        members: [{ userId, email: userEmail, role: 'owner' }],
        createdAt: new Date().toISOString()
    };
    const wsRef = await db.collection('workspaces').add(ws);
    return { id: wsRef.id, ...ws };
};

const workspaceController = {
    async list(req, res) {
        const { uid, email, name } = req.user;
        const db = getFirestore();

        let workspaces = [];

        if (!db) {
            workspaces = Array.from(inMemoryWorkspaces.values()).filter(w => w.members.some(m => m.userId === uid));
            if (workspaces.length === 0) {
                const defaultWs = await getOrCreateDefaultWorkspace(uid, email, name);
                workspaces.push(defaultWs);
            }
        } else {
            // Firestore array-contains workaround: since members is an array of objects, 
            // we can't easily query `members array-contains {userId: '...'}` because roles might differ.
            // Better schema: storing memberIds as a flat array for querying, and a map for roles.
            // But for now, we'll fetch where ownerId == uid OR we do a broader fetch (not ideal for huge apps, but ok for now).
            // Let's actually assume we keep `memberIds` array for easy querying.

            // Wait, let's fix the schema so querying is easy:
            // add `memberIds: [uid]`

            const snap = await db.collection('workspaces').where('memberIds', 'array-contains', uid).get();
            workspaces = snap.docs.map(d => ({ id: d.id, ...d.data() }));

            if (workspaces.length === 0) {
                // First login, create default workspace!
                const defaultName = `${name ? name.split(' ')[0] + "'s" : "My"} Workspace`;
                const ws = {
                    name: defaultName,
                    ownerId: uid,
                    isDefault: true,
                    memberIds: [uid],
                    members: { [uid]: { email: email, role: 'owner' } },
                    createdAt: new Date().toISOString()
                };
                const wsRef = await db.collection('workspaces').add(ws);
                workspaces.push({ id: wsRef.id, ...ws });
            }
        }

        res.json({ workspaces });
    },

    async create(req, res) {
        const { name } = req.body;
        const { uid, email } = req.user;
        if (!name) return res.status(400).json({ error: 'Workspace name is required' });

        const ws = {
            name: name.trim(),
            ownerId: uid,
            isDefault: false,
            memberIds: [uid],
            members: { [uid]: { email, role: 'owner' } },
            createdAt: new Date().toISOString()
        };

        const db = getFirestore();
        if (!db) {
            ws.id = uuidv4();
            inMemoryWorkspaces.set(ws.id, ws);
            return res.status(201).json({ workspace: ws });
        }

        const ref = await db.collection('workspaces').add(ws);
        res.status(201).json({ workspace: { id: ref.id, ...ws } });
    },

    async inviteMember(req, res) {
        const { workspaceId } = req.params;
        const { inviteEmail, role } = req.body; // role: admin or viewer
        const db = getFirestore();

        if (!['admin', 'viewer'].includes(role)) {
            return res.status(400).json({ error: 'Invalid role. Must be admin or viewer' });
        }

        // Dummy logic for adding members via email without them accepting first
        // In real life, we generate an invite link or look up user by email.
        // Assuming we look up the user by email:
        if (!db) return res.status(500).json({ error: 'Database not connected' });

        const usersSnap = await db.collection('users').where('email', '==', inviteEmail).limit(1).get();
        if (usersSnap.empty) return res.status(404).json({ error: 'User with this email not found on WebPulse' });

        const invitedUser = { id: usersSnap.docs[0].id, ...usersSnap.docs[0].data() };

        const wsRef = db.collection('workspaces').doc(workspaceId);
        const wsDoc = await wsRef.get();
        if (!wsDoc.exists) return res.status(404).json({ error: 'Workspace not found' });
        const wsData = wsDoc.data();

        // Check if current user is owner/admin
        const myRole = wsData.members[req.user.uid]?.role;
        if (myRole !== 'owner' && myRole !== 'admin') {
            return res.status(403).json({ error: 'Only admins can invite members' });
        }

        wsData.memberIds.push(invitedUser.id);
        wsData.members[invitedUser.id] = { email: invitedUser.email, role: role };

        await wsRef.update({
            memberIds: Array.from(new Set(wsData.memberIds)), // dedupe
            members: wsData.members
        });

        res.json({ message: 'User invited successfully', members: wsData.members });
    }
};

module.exports = workspaceController;
