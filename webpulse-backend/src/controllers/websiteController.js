const { v4: uuidv4 } = require('uuid');
const { getFirestore } = require('../config/firebase');

// In-memory store for demo mode (no Firebase)
const inMemoryWebsites = new Map();

const websiteController = {
    async list(req, res) {
        const db = getFirestore();
        if (!db) {
            const sites = Array.from(inMemoryWebsites.values()).filter(w => w.workspaceId === req.workspaceId);
            return res.json({ websites: sites });
        }
        const snap = await db.collection('websites').where('workspaceId', '==', req.workspaceId).get();
        const websites = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        res.json({ websites });
    },

    async create(req, res) {
        const { url, name } = req.body;
        if (!url) return res.status(400).json({ error: 'URL is required' });

        const website = {
            id: uuidv4(),
            url: url.trim(),
            name: name || new URL(url).hostname,
            workspaceId: req.workspaceId,
            userId: req.user.uid, // creator tracking
            createdAt: new Date().toISOString(),
            lastScannedAt: null,
            scores: { seo: 0, performance: 0, security: 0, overall: 0 },
        };

        const db = getFirestore();
        if (!db) {
            inMemoryWebsites.set(website.id, website);
        } else {
            await db.collection('websites').doc(website.id).set(website);
        }

        res.status(201).json({ website });
    },

    async get(req, res) {
        const { id } = req.params;
        const db = getFirestore();
        if (!db) {
            const w = inMemoryWebsites.get(id);
            if (!w || w.workspaceId !== req.workspaceId) return res.status(404).json({ error: 'Not found' });
            return res.json({ website: w });
        }
        const doc = await db.collection('websites').doc(id).get();
        if (!doc.exists || doc.data().workspaceId !== req.workspaceId) {
            return res.status(404).json({ error: 'Website not found' });
        }
        res.json({ website: { id: doc.id, ...doc.data() } });
    },

    async update(req, res) {
        const { id } = req.params;
        const updates = { name: req.body.name, updatedAt: new Date().toISOString() };
        const db = getFirestore();
        if (!db) {
            const w = inMemoryWebsites.get(id);
            if (!w) return res.status(404).json({ error: 'Not found' });
            inMemoryWebsites.set(id, { ...w, ...updates });
            return res.json({ website: inMemoryWebsites.get(id) });
        }
        await db.collection('websites').doc(id).update(updates);
        res.json({ message: 'Updated successfully' });
    },

    async remove(req, res) {
        const { id } = req.params;
        const db = getFirestore();
        if (!db) {
            inMemoryWebsites.delete(id);
        } else {
            await db.collection('websites').doc(id).delete();
        }
        res.json({ message: 'Website removed' });
    },
};

module.exports = websiteController;
