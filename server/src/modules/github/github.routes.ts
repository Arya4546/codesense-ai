import { Router } from 'express';
import { githubController } from './github.controller';
import { protect } from '../../middlewares/auth.middleware';

const router = Router();

// Public routes for direct login
router.get('/auth', (req, res, next) => {
  // If user is logged in, treat it as a linking request
  // Otherwise, it's a login/signup request
  githubController.getAuthUrl(req, res, next);
});

router.get('/callback', githubController.handleCallback);

// Protected routes
router.post('/sync', protect, githubController.syncRepositories);

export default router;
