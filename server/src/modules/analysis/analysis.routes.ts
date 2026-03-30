import { Router } from 'express';
import { analysisController } from './analysis.controller';
import { protect } from '../../middlewares/auth.middleware';

const router = Router();

router.use(protect);

router.get('/:analysisId', analysisController.getAnalysisDetails);
router.get('/:analysisId/files/content', analysisController.getFileContent);

export default router;
