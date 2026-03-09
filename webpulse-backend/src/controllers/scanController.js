const { v4: uuidv4 } = require('uuid');
const { getFirestore } = require('../config/firebase');
const scanWorker = require('../workers/scanWorker');
const sseManager = require('../utils/sseManager');
const { scanQueue, getIsRedisConnected } = require('../utils/bullmq');

const inMemoryScans = new Map();

const scanController = {
    async create(req, res) {
        const { websiteId, url } = req.body;
        if (!url) return res.status(400).json({ error: 'URL is required' });

        const scan = {
            id: uuidv4(),
            workspaceId: req.workspaceId,
            websiteId: websiteId || null,
            url: url.trim(),
            userId: req.user.uid,
            status: 'queued',
            createdAt: new Date().toISOString(),
            startedAt: null,
            completedAt: null,
            scores: {},
            summary: {},
        };

        const db = getFirestore();
        if (!db) {
            inMemoryScans.set(scan.id, scan);
        } else {
            await db.collection('scans').doc(scan.id).set(scan);
        }

        // Add to Redis Queue instead of running directly
        try {
            if (getIsRedisConnected()) {
                await scanQueue.add('website-scan', {
                    scanId: scan.id,
                    workspaceId: scan.workspaceId,
                    websiteId: scan.websiteId,
                    url: scan.url,
                    userId: scan.userId
                });
                console.log(`[Queue] Added scan job for ${scan.url}`);
            } else {
                console.log(`⚠️  [Fallback] Redis not connected. Running scan synchronously in background for ${scan.url}`);
                const db = getFirestore();
                // Run in background without awaiting so we don't block the HTTP resp
                scanWorker.runScan(scan.id, scan.url, db, inMemoryScans).catch(console.error);
            }
            res.status(201).json({ scan, message: 'Scan initialized successfully.' });
        } catch (err) {
            console.error('Failed to add scan to queue:', err);
            res.status(500).json({ error: 'Failed to initialize scan' });
        }
    },

    async get(req, res) {
        const { id } = req.params;
        const db = getFirestore();
        let scan;
        if (!db) {
            scan = inMemoryScans.get(id);
        } else {
            const doc = await db.collection('scans').doc(id).get();
            scan = doc.exists ? { id: doc.id, ...doc.data() } : null;
        }
        if (!scan) return res.status(404).json({ error: 'Scan not found' });
        res.json({ scan });
    },

    async results(req, res) {
        const { id } = req.params;
        const db = getFirestore();
        let scan;
        if (!db) {
            scan = inMemoryScans.get(id);
        } else {
            const doc = await db.collection('scans').doc(id).get();
            scan = doc.exists ? { id: doc.id, ...doc.data() } : null;
        }
        if (!scan) return res.status(404).json({ error: 'Scan not found' });
        if (!scan) return res.status(404).json({ error: 'Scan not found' });
        if (scan.status !== 'completed' && scan.status !== 'failed') return res.json({ scan, message: 'Scan still in progress' });
        res.json({ scan });
    },

    async stream(req, res) {
        const { id } = req.params;

        // Setup SSE headers
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders(); // flush the headers to establish connecting immediately

        // Send an initial connected message
        res.write(`data: ${JSON.stringify({ type: 'connected', message: 'Stream initialized' })}\n\n`);

        // The listener function
        const listener = (data) => {
            res.write(`data: ${JSON.stringify(data)}\n\n`);
            if (data.type === 'complete' || data.type === 'error') {
                res.end();
            }
        };

        const eventName = `scan:${id}`;
        sseManager.on(eventName, listener);

        // Cleanup on client disconnect
        req.on('close', () => {
            sseManager.removeListener(eventName, listener);
        });
    },

    async listByWebsite(req, res) {
        const { websiteId } = req.params;
        const db = getFirestore();
        if (!db) {
            const scans = Array.from(inMemoryScans.values()).filter(s => s.websiteId === websiteId);
            return res.json({ scans });
        }
        try {
            const snap = await db.collection('scans').where('websiteId', '==', websiteId).get();
            const scans = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            scans.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            res.json({ scans: scans.slice(0, 10) });
        } catch (err) {
            console.error('Error fetching latest scans:', err.message);
            res.json({ scans: [] });
        }
    },
};

module.exports = scanController;
