import { Router } from 'express';
import crypto from 'crypto';
import { webhookController } from './webhook.controller';
import { ApiError } from '../../utils';

const router = Router();

// Middleware: Verify that the request came from GitHub using your GITHUB_WEBHOOK_SECRET
const verifySignature = (req: any, res: any, next: any) => {
  const signature = req.headers['x-hub-signature-256'];
  const secret = process.env.GITHUB_WEBHOOK_SECRET;

  if (!secret) {
    console.warn('⚠️ GITHUB_WEBHOOK_SECRET not set. Skipping signature verification (UNSAFE).');
    return next();
  }

  if (!signature) {
    throw new ApiError(401, 'No GitHub signature provided');
  }

  const hmac = crypto.createHmac('sha256', secret);
  // We use the raw body if available, or stringify the parsed body
  const body = JSON.stringify(req.body);
  const digest = 'sha256=' + hmac.update(body).digest('hex');

  if (signature !== digest) {
    console.error('❌ Webhook signature mismatch!');
    throw new ApiError(401, 'Invalid GitHub signature');
  }

  next();
};

// This endpoint is PUBLIC but protected by the signature check
router.post('/', verifySignature, webhookController.handleWebhook);

export default router;
