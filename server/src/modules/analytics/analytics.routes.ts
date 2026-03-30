import { Router } from 'express';
import { getOverview, getTrends } from './analytics.controller';

const router = Router();

router.get('/overview', getOverview);
router.get('/trends', getTrends);

export default router;
