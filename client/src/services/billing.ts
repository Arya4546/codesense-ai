import { api } from './api';

export interface BillingStatus {
  plan: 'free' | 'pro' | 'enterprise';
  maxRepos: number;
  usedRepos: number;
  stripeCustomerId: string | null;
}

export const getBillingStatus = async () => {
  const response = await api.get<{ success: boolean; data: BillingStatus }>('/billing/status');
  return response.data;
};

export const createCheckoutSession = async (plan: 'pro' | 'enterprise') => {
  const response = await api.post<{ success: boolean; data: { url: string } }>('/billing/checkout', { plan });
  return response.data;
};
