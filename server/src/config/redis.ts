import IORedis from 'ioredis';

// ─── Raw config (used by BullMQ) ───
export const redisConfig = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: Number(process.env.REDIS_PORT) || 6379,
  maxRetriesPerRequest: null as null, // Critical for BullMQ
};

// ─── Shared instance (used by non-BullMQ code) ───
export const redisConnection = new IORedis(redisConfig);

redisConnection.on('error', (err) => {
  console.error('❌ Redis Connection Error:', err);
});

redisConnection.on('connect', () => {
  console.log('✅ Redis Connected');
});

export default redisConnection;
