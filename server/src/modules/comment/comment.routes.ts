import { Router } from 'express';
import { commentController } from './comment.controller';
import { protect } from '../../middlewares/auth.middleware';

const router = Router({ mergeParams: true });

router.use(protect);

router.get('/', commentController.getComments);
router.post('/', commentController.createComment);
router.put('/:id/resolve', commentController.resolveComment);

export default router;
