import { Request, Response, NextFunction } from 'express';
import { BillingService } from './billing.service';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-12-18.acacia' as any,
});

/**
 * POST /billing/checkout — create a Stripe checkout session
 */
export const createCheckout = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orgId = (req as any).orgId || (req.user as any)?.organizationId;
    const { plan } = req.body;

    if (!['pro', 'enterprise'].includes(plan)) {
      return res.status(400).json({ success: false, message: 'Invalid plan. Choose pro or enterprise.' });
    }

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const session = await BillingService.createCheckoutSession(
      orgId,
      plan,
      `${clientUrl}/billing?success=true`,
      `${clientUrl}/billing?cancelled=true`
    );

    res.json({ success: true, data: { url: session.url } });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /billing/webhook — Stripe webhook endpoint
 */
export const handleWebhook = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const sig = req.headers['stripe-signature'] as string;
    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
    } catch (err: any) {
      console.error(`[Billing] Webhook signature verification failed: ${err.message}`);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    await BillingService.handleWebhookEvent(event);
    res.json({ received: true });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /billing/status — returns current plan and usage
 */
export const getBillingStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const orgId = (req as any).orgId || (req.user as any)?.organizationId;
    const status = await BillingService.getBillingStatus(orgId);
    res.json({ success: true, data: status });
  } catch (error) {
    next(error);
  }
};
