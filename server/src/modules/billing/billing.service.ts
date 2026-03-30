import Stripe from 'stripe';
import { Organization } from '../index';
import ApiError from '../../utils/ApiError';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-12-18.acacia' as any,
});

const PLAN_PRICES: Record<string, { priceId: string; maxRepos: number }> = {
  pro: { priceId: process.env.STRIPE_PRO_PRICE_ID || 'price_pro_placeholder', maxRepos: 25 },
  enterprise: { priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID || 'price_ent_placeholder', maxRepos: 999 },
};

export class BillingService {
  /**
   * Creates a Stripe customer for the organization if one doesn't exist.
   */
  static async ensureStripeCustomer(orgId: string): Promise<string> {
    const org = await Organization.findByPk(orgId);
    if (!org) throw new ApiError(404, 'Organization not found');

    if (org.stripeCustomerId) return org.stripeCustomerId;

    const customer = await stripe.customers.create({
      name: org.name,
      metadata: { orgId: org.id, slug: org.slug },
    });

    await org.update({ stripeCustomerId: customer.id });
    return customer.id;
  }

  /**
   * Creates a Stripe Checkout Session for upgrading the org plan.
   */
  static async createCheckoutSession(orgId: string, plan: 'pro' | 'enterprise', successUrl: string, cancelUrl: string) {
    const customerId = await this.ensureStripeCustomer(orgId);
    const planConfig = PLAN_PRICES[plan];
    if (!planConfig) throw new ApiError(400, `Invalid plan: ${plan}`);

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      line_items: [{ price: planConfig.priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: { orgId, plan },
    });

    return session;
  }

  /**
   * Handles Stripe webhook events to update the organization plan.
   */
  static async handleWebhookEvent(event: Stripe.Event) {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const orgId = session.metadata?.orgId;
        const plan = session.metadata?.plan as 'pro' | 'enterprise';
        if (orgId && plan) {
          const planConfig = PLAN_PRICES[plan];
          await Organization.update(
            { plan, maxRepos: planConfig?.maxRepos || 25 },
            { where: { id: orgId } }
          );
          console.log(`[Billing] Organization ${orgId} upgraded to ${plan}`);
        }
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;
        const org = await Organization.findOne({ where: { stripeCustomerId: customerId } });
        if (org) {
          await org.update({ plan: 'free', maxRepos: 3 });
          console.log(`[Billing] Organization ${org.id} downgraded to free (subscription cancelled)`);
        }
        break;
      }
      default:
        break;
    }
  }

  /**
   * Returns the billing status for an organization.
   */
  static async getBillingStatus(orgId: string) {
    const org = await Organization.findByPk(orgId);
    if (!org) throw new ApiError(404, 'Organization not found');

    const { Repository } = await import('../index');
    const repoCount = await Repository.count({ where: { organizationId: orgId } });

    return {
      plan: org.plan,
      maxRepos: org.maxRepos,
      usedRepos: repoCount,
      stripeCustomerId: org.stripeCustomerId,
    };
  }
}
