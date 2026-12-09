import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';
import { useSubscription } from '@/hooks/useSubscription';

/**
 * Nov 30 2026 (owner): stolen alerts come with a subscription only (the $10 monthly plan and the
 * Business plan). One-time checks and the free check don't include them. The database enforces the
 * same rule (see the user_watchlist trigger in supabase/migrations/20261130190000_stolen_alerts_paid.sql).
 */
const NOT_A_SUBSCRIPTION = new Set(['single', 'complete', 'free', '']);

export function useStolenAlertsAccess(): { loading: boolean; allowed: boolean } {
  const { user } = useUnifiedAuth();
  const { subscriptionData } = useSubscription();
  const [rowAllowed, setRowAllowed] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!user) {
      setRowAllowed(false);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from('subscriptions')
        .select('plan,status')
        .eq('user_id', user.id)
        .eq('status', 'active');
      if (cancelled) return;
      setRowAllowed((data ?? []).some((r: { plan: string | null }) => !NOT_A_SUBSCRIPTION.has(r.plan ?? '')));
    })().catch(() => {
      if (!cancelled) setRowAllowed(false);
    });
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const allowed = subscriptionData?.subscribed === true || rowAllowed === true;
  return { loading: !!user && rowAllowed === null && !allowed, allowed };
}
