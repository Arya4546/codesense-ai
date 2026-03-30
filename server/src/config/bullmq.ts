import { Queue } from 'bullmq';
import dotenv from 'dotenv';

dotenv.config();

const exampleQueue = new Queue('example-queue', {
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT) || 6379,
  },
});

export { exampleQueue };
