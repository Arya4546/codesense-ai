import { Worker, Job } from 'bullmq';
import { ANALYSIS_QUEUE_NAME, AnalysisJobData } from '../queues/analysis.queue';
import { AnalysisService } from '../services/analysis.service';
import User from '../modules/user/user.model';
import Repository from '../modules/repository/repository.model';
import Analysis from '../modules/analysis/analysis.model';
import { getIO } from '../config/socket';

// ─── Worker ───
const analysisWorker = new Worker<AnalysisJobData>(
  ANALYSIS_QUEUE_NAME,
  async (job: Job<AnalysisJobData>) => {
    const { repoId, repoFullName, prNumber, prAction, senderLogin } = job.data;
    const startTime = Date.now();

    console.log(`🔥 [HANDLER START] Processing: ${repoFullName} PR #${prNumber}`);

    // ── Phase 8: Create analysis record ──
    const analysis = await Analysis.create({
      repositoryId: repoId,
      prNumber,
      prAction,
      senderLogin,
      status: 'processing',
    });

    try {
      try {
        getIO().to(`analysis_${analysis.id}`).emit('analysis_status_changed', { analysisId: analysis.id, status: 'processing' });
      } catch (e) { /* ignore */ }
      
      // 1. Look up the GitHub token
      const repo = await Repository.findByPk(repoId);
      if (!repo) throw new Error(`Repository ${repoId} not found`);

      const user = await User.findByPk(repo.addedById);
      if (!user?.githubAccessToken) {
        throw new Error(`No GitHub token found for user ${repo.addedById}. Re-link GitHub.`);
      }

      // 2. Run the full analysis pipeline
      const [owner, repoName] = repoFullName.split('/');
      const results = await AnalysisService.analyzePR(owner, repoName, prNumber, user.githubAccessToken);

      // 3. Compute summary metrics
      const totalFunctions = results.reduce((sum, r) => sum + r.metrics.totalFunctions, 0);
      const totalLoops = results.reduce((sum, r) => sum + r.metrics.totalLoops, 0);
      const maxComplexity = Math.max(0, ...results.map((r) => r.metrics.maxComplexity));
      const hasRecursion = results.some((r) => r.metrics.hasRecursion);
      const totalDups = results.reduce((sum, r) => sum + r.metrics.duplicateBlockCount, 0);

      // 4. Aggregate AI reviews
      const aiSummary = results
        .filter((r) => r.aiReview)
        .map((r) => ({
          filename: r.filename,
          review: r.aiReview,
        }));

      // ── Phase 8: Persist results ──
      const duration = Date.now() - startTime;
      await analysis.update({
        status: 'completed',
        fileCount: results.length,
        totalFunctions,
        totalLoops,
        maxComplexity,
        hasRecursion,
        duplicateBlockCount: totalDups,
        results,
        aiSummary: aiSummary.length > 0 ? aiSummary : null,
        duration,
      });

      try {
        getIO().to(`analysis_${analysis.id}`).emit('analysis_status_changed', { analysisId: analysis.id, status: 'completed' });
      } catch (e) { /* ignore */ }

      console.log(`[SUMMARY] ${results.length} files, ${totalFunctions} fns, ${totalLoops} loops, max complexity: ${maxComplexity}${hasRecursion ? ', recursion detected' : ''}${totalDups > 0 ? `, ${totalDups} duplicate blocks` : ''}`);
      console.log(`[Analysis] Saved (ID: ${analysis.id}, ${duration}ms)`);

      return { status: 'completed', analysisId: analysis.id, prNumber, fileCount: results.length };
    } catch (err: any) {
      // ── Phase 8: Mark as failed ──
      await analysis.update({
        status: 'failed',
        errorMessage: err.message,
        duration: Date.now() - startTime,
      });

      try {
        getIO().to(`analysis_${analysis.id}`).emit('analysis_status_changed', { analysisId: analysis.id, status: 'failed' });
      } catch (e) { /* ignore */ }

      console.error(`[ERROR] [HANDLER ERROR] ${err.message}`);
      throw err;
    }
  },
  {
    connection: { 
      host: process.env.REDIS_HOST || '127.0.0.1', 
      port: Number(process.env.REDIS_PORT) || 6379,
      maxRetriesPerRequest: null 
    },
    concurrency: 1,
  }
);

console.log(`🕵️ Worker initialized and listening on queue: ${ANALYSIS_QUEUE_NAME}`);

// ─── Lifecycle Events ───
analysisWorker.on('ready', () => console.log('🕵️ Worker READY and listening.'));
analysisWorker.on('active', (job) => console.log(`🏃 Job ${job.id} is now ACTIVE.`));
analysisWorker.on('completed', (job) => console.log(`🎉 Job ${job.id} COMPLETED.`));
analysisWorker.on('failed', (job, err) => console.error(`💥 Job ${job?.id} FAILED: ${err.message}`));
analysisWorker.on('error', (err) => console.error('🚫 Worker Error:', err.message));
analysisWorker.on('drained', () => console.log('📭 Queue is empty (Drained).'));

export default analysisWorker;
