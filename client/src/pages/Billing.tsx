import { useState, useEffect } from 'react';
import { getBillingStatus, createCheckoutSession, type BillingStatus } from '../services/billing';
import { Button } from '../components/ui';
import { Skeleton } from '../components/ui/Loader';
import { FaCheck, FaCrown, FaRocket, FaBuilding } from 'react-icons/fa6';
import { cn } from '../lib/utils';

const plans = [
  {
    id: 'free' as const,
    name: 'Free',
    price: '$0',
    period: '/forever',
    icon: FaRocket,
    color: 'text-muted-foreground',
    borderColor: 'border-border/60',
    features: ['3 Repositories', 'Basic AST Analysis', 'Community Support', 'Standard Scans'],
  },
  {
    id: 'pro' as const,
    name: 'Pro',
    price: '$29',
    period: '/month',
    icon: FaCrown,
    color: 'text-amber-400',
    borderColor: 'border-amber-500/50',
    features: ['25 Repositories', 'AI Code Reviews', 'Priority Support', 'Real-time Collaboration', 'Advanced Analytics'],
    popular: true,
  },
  {
    id: 'enterprise' as const,
    name: 'Enterprise',
    price: '$99',
    period: '/month',
    icon: FaBuilding,
    color: 'text-purple-400',
    borderColor: 'border-purple-500/50',
    features: ['Unlimited Repositories', 'Custom AI Models', 'Dedicated Support', 'SSO & SAML', 'Audit Logs', 'SLA Guarantee'],
  },
];

export function Billing() {
  const [status, setStatus] = useState<BillingStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRedirecting, setIsRedirecting] = useState<string | null>(null);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await getBillingStatus();
        setStatus(res.data);
      } catch (err) {
        console.error('Failed to load billing status', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStatus();
  }, []);

  const handleUpgrade = async (plan: 'pro' | 'enterprise') => {
    try {
      setIsRedirecting(plan);
      const res = await createCheckoutSession(plan);
      if (res.data.url) {
        window.location.href = res.data.url;
      }
    } catch (err) {
      console.error('Checkout failed', err);
      setIsRedirecting(null);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 md:px-8 space-y-12 animate-in fade-in zoom-in-95 duration-500">
      
      {/* Header */}
      <div className="border-b border-border/50 pb-6">
        <h1 className="text-4xl font-extrabold tracking-tight mb-2">Billing & Plans</h1>
        <p className="text-muted-foreground text-sm font-mono">
          Manage your subscription and unlock advanced capabilities.
        </p>
      </div>

      {/* Current Usage Bar */}
      {status && (
        <div className="bg-card border border-border/60 p-4 md:p-6 shadow-lg rounded-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">Current Plan</p>
              <p className="text-2xl font-black tracking-tight capitalize">{status.plan}
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  ({status.usedRepos} / {status.maxRepos} repos used)
                </span>
              </p>
            </div>
            <div className="w-full md:w-64">
              <div className="h-2 bg-muted/30 w-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-500"
                  style={{ width: `${Math.min((status.usedRepos / status.maxRepos) * 100, 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-muted-foreground mt-1 text-right">
                {Math.round((status.usedRepos / status.maxRepos) * 100)}% capacity used
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Plan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => {
          const isCurrent = status?.plan === plan.id;
          const isUpgrade = plan.id !== 'free' && !isCurrent;

          return (
            <div
              key={plan.id}
              className={cn(
                "relative bg-card border p-6 md:p-8 shadow-lg flex flex-col transition-all hover:shadow-2xl group rounded-sm",
                plan.borderColor,
                plan.popular && "ring-1 ring-amber-500/30",
                isCurrent && "ring-2 ring-primary"
              )}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-black text-[10px] font-black uppercase tracking-widest px-4 py-1">
                  Most Popular
                </div>
              )}

              {isCurrent && (
                <div className="absolute -top-3 right-4 bg-primary text-primary-foreground text-[10px] font-black uppercase tracking-widest px-4 py-1">
                  Current
                </div>
              )}

              <div className="mb-6">
                <plan.icon className={cn("h-8 w-8 mb-4", plan.color)} />
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <div className="mt-2">
                  <span className="text-4xl font-black tracking-tighter">{plan.price}</span>
                  <span className="text-sm text-muted-foreground">{plan.period}</span>
                </div>
              </div>

              <ul className="flex-1 space-y-3 mb-8">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-sm text-muted-foreground">
                    <FaCheck className={cn("h-3 w-3 shrink-0", plan.color)} />
                    {feature}
                  </li>
                ))}
              </ul>

              {isUpgrade ? (
                <Button
                  onClick={() => handleUpgrade(plan.id as 'pro' | 'enterprise')}
                  disabled={!!isRedirecting}
                  className={cn(
                    "w-full font-bold uppercase tracking-widest text-xs h-12",
                    plan.popular && "bg-amber-500 hover:bg-amber-600 text-black"
                  )}
                >
                  {isRedirecting === plan.id ? 'Redirecting...' : `Upgrade to ${plan.name}`}
                </Button>
              ) : isCurrent ? (
                <div className="w-full text-center py-3 text-xs font-bold uppercase tracking-widest text-muted-foreground border border-border">
                  Active Plan
                </div>
              ) : (
                <div className="w-full text-center py-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  Current Tier
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
}
