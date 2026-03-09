const { Worker } = require('bullmq');
const { redisConnection } = require('../utils/bullmq');
const scanWorker = require('./scanWorker');
const { getFirestore } = require('../config/firebase');

// The in-memory map fallback
const inMemoryScans = new Map();

// Initialize the Worker to process the 'scans' queue
const processor = new Worker('scans', async (job) => {
    const { scanId, url, websiteId, userId } = job.data;
    const db = getFirestore();

    console.log(`[BullMQ Worker] 🚀 Started processing scan job ${job.id} for ${url}`);

    try {
        await scanWorker.runScan(scanId, url, db, inMemoryScans);
        console.log(`[BullMQ Worker] ✅ Successfully completed scan job ${job.id}`);
    } catch (err) {
        console.error(`[BullMQ Worker] ❌ Scan job ${job.id} failed:`, err);
        throw err; // Re-throw so BullMQ marks it as failed in Redis
    }
}, {
    connection: redisConnection,
    concurrency: 2, // Limit concurrent Puppeteer instances to prevent CPU crashing
});

processor.on('completed', job => {
    console.log(`Job with id ${job.id} has been completed`);
});

processor.on('failed', (job, err) => {
    console.error(`Job with id ${job.id} has failed with ${err.message}`);
});

module.exports = processor;
