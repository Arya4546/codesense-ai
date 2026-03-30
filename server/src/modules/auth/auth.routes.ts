import { Router } from 'express';
import * as authController from './auth.controller';
import * as authValidation from './auth.validation';
import { protect, validate } from '../../middlewares';

const router = Router();

router.post('/register', validate(authValidation.registerSchema), authController.register);
router.post('/login', validate(authValidation.loginSchema), authController.login);
router.get('/me', protect, authController.getMe);

export default router;
