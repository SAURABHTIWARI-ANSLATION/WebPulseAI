const cron = require('node-cron');
const { getFirestore } = require('../config/firebase');
const { scanQueue, getIsRedisConnected } = require('../utils/bullmq');
const { v4: uuidv4 } = require('uuid');
const scanWorker = require('./scanWorker');

/**
 * WebPulse AI - Daily Scan Scheduler
 * Runs every day at midnight to automatically scan all active websites
 * to provide the "24/7 Monitoring" feature promised on the landing page.
 */
class Scheduler {
    start() {
        console.log('⏰ Starting 24/7 Monitoring Scheduler...');

        // Run every day at 00:00 server time
        cron.schedule('0 0 * * *', async () => {
            console.log('\n--- 🌙 Running Daily Auto-Scans ---\n');
            const db = getFirestore();
            if (!db) {
                console.log('No database connected. Scheduler skipped.');
                return;
            }

            try {
                // Fetch all websites
                const websitesSnap = await db.collection('websites').get();
                if (websitesSnap.empty) {
                    console.log('No websites found for daily scan.');
                    return;
                }

                console.log(`Found ${websitesSnap.docs.length} websites to scan.`);

                // Queue scans sequentially to avoid crushing the server/puppeteer instances
                for (const doc of websitesSnap.docs) {
                    const website = { id: doc.id, ...doc.data() };

                    const scanId = uuidv4();
                    const scanDoc = {
                        id: scanId,
                        websiteId: website.id,
                        url: website.url,
                        userId: website.userId,
                        status: 'queued',
                        createdAt: new Date().toISOString(),
                        startedAt: null,
                        completedAt: null,
                        type: 'automated', // Flag it as an auto-scan
                    };

                    await db.collection('scans').doc(scanId).set(scanDoc);

                    // Add to BullMQ queue instead of awaiting direct synchronous execution
                    try {
                        if (getIsRedisConnected()) {
                            await scanQueue.add('daily-cron-scan', {
                                scanId: scanId,
                                websiteId: website.id,
                                url: website.url,
                                userId: website.userId
                            });
                            console.log(`[Cron Scheduler] Queued automated scan for ${website.url} [Scan ID: ${scanId}]`);
                        } else {
                            console.log(`[Cron Scheduler] Redis missing. Running automated background scan synchronously for: ${website.url}`);
                            await scanWorker.runScan(scanId, website.url, db);
                        }
                    } catch (err) {
                        console.error(`Daily scan failed to queue for ${website.url}:`, err.message);
                    }
                }

                console.log('\n--- 🌅 Daily Auto-Scans Complete ---\n');
            } catch (err) {
                console.error('Scheduler error:', err);
            }
        });
    }
}

module.exports = new Scheduler();
