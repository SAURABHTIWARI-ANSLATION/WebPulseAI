const { Queue } = require('bullmq');
const Redis = require('ioredis');

// Connect to Redis 
const redisConnection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
    retryStrategy: (times) => {
        if (times > 2) {
            console.warn('⚠️  Real Redis connection failed. Scans will run synchronously as a fallback fallback.');
            return null; // Stop retrying 
        }
        return 1000;
    }
});

let isRedisConnected = false;

redisConnection.on('connect', () => {
    isRedisConnected = true;
});

redisConnection.on('error', (err) => {
    isRedisConnected = false;
    if (err.code !== 'ECONNREFUSED') {
        console.error('Redis Error:', err.message);
    }
});

const scanQueue = new Queue('scans', { connection: redisConnection });

module.exports = {
    scanQueue,
    redisConnection,
    getIsRedisConnected: () => isRedisConnected
};
