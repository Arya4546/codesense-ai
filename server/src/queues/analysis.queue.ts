import { Queue } from 'bullmq';
import { redisConfig } from '../config/redis';

// ─── Constants ───
export const ANALYSIS_QUEUE_NAME = 'pr-analysis';

// ─── Queue Instance ───
export const analysisQueue = new Queue(ANALYSIS_QUEUE_NAME, {
  connection: redisConfig,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: { count: 100 },  // Keep last 100 completed jobs
    removeOnFail: { count: 500 },      // Keep last 500 failed jobs for debugging
  },
});

// ─── Job Types ───
export interface AnalysisJobData {
  repoId: string;
  repoFullName: string;
  prNumber: number;
  prTitle: string;
  prAction: string;  // 'opened' | 'synchronize'
  senderLogin: string;
}

// ─── Helper ───
export const addAnalysisJob = async (data: AnalysisJobData) => {
  const timestamp = Date.now();
  const jobId = `${data.repoFullName}-pr-${data.prNumber}-${timestamp}`;

  const job = await analysisQueue.add('analyze-pr', data, {
    jobId, // Unique per event
  });

  console.log(`📦 Job queued: ${jobId} (ID: ${job.id})`);
  return job;
};
