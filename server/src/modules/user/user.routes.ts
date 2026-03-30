import { Router } from 'express';
import * as userController from './user.controller';
import * as userValidation from './user.validation';
import { protect, validate } from '../../middlewares';

const router = Router();

// Apply the protect middleware to all routes below
router.use(protect);

router.put('/profile', validate(userValidation.updateProfileSchema), userController.updateProfile);
router.get('/organization', userController.getOrganization);
router.get('/organization/members', userController.getMembers);

export default router;
