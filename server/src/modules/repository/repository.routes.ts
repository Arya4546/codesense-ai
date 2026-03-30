import { Router } from 'express';
import { repositoryController } from './repository.controller';
import { protect } from '../../middlewares/auth.middleware';
import { analysisController } from '../analysis/analysis.controller';

const router = Router();

router.use(protect);

router.get('/', repositoryController.getRepositories);
router.patch('/:id/track', repositoryController.toggleTracking);
router.get('/:repoId/analyses', analysisController.getAnalysesByRepo);

export default router;
