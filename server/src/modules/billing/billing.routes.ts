import { Router, raw } from 'express';
import { createCheckout, handleWebhook, getBillingStatus } from './billing.controller';
import { protect } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/rbac.middleware';

const router = Router();

// Stripe webhook needs raw body (before JSON parsing)
router.post('/webhook', raw({ type: 'application/json' }), handleWebhook);

// Protected routes
router.use(protect);
router.get('/status', getBillingStatus);
router.post('/checkout', authorize('owner', 'admin'), createCheckout);

export default router;
