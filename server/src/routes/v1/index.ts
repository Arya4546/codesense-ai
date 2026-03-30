import { Router } from 'express';
import authRoutes from '../../modules/auth/auth.routes';
import userRoutes from '../../modules/user/user.routes';
import githubRoutes from '../../modules/github/github.routes';
import repoRoutes from '../../modules/repository/repository.routes';
import webhookRoutes from '../../modules/github/webhook.routes';
import analysisRoutes from '../../modules/analysis/analysis.routes';
import commentRoutes from '../../modules/comment/comment.routes';
import analyticsRoutes from '../../modules/analytics/analytics.routes';
import billingRoutes from '../../modules/billing/billing.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/github', githubRoutes);
router.use('/repositories', repoRoutes);
router.use('/github/webhook', webhookRoutes);
router.use('/analyses', analysisRoutes);
router.use('/analyses/:analysisId/comments', commentRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/billing', billingRoutes);

export default router;
