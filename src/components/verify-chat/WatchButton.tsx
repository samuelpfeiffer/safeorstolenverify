import React, { useState } from 'react';
import { Bell, BellRing, Loader2, Lock } from 'lucide-react';
import { Link } from '@/lib/router-compat';
import { useStolenAlertsAccess } from '@/hooks/useStolenAlertsAccess';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';
import { getOrCreateFingerprint } from '@/hooks/useVerifyGate';
import { savePendingWatch } from '@/lib/pendingWatch';
import { trackCheckout, trackFunnelStage } from '@/lib/funnelAnalytics';

/**
 * Stolen alerts (Nov 30 2026: a subscription feature, owner's decision). Subscribers tap
 * "Alert me if this is reported stolen" to add the item to their watchlist; everyone else sees
 * that alerts come with the monthly plan.
 * Dec 8 2026: that offer now opens the $10 monthly checkout in one tap (it used to send people to
 * /pricing first). The item is remembered, and /payment-success turns its alert on after payment.
 * The daily re-check (check-watchlist-matches, mode=sweep, 7 a.m. Arizona time)
 * searches the same real sources again and emails the user once if it's reported stolen.
 */
interface WatchButtonProps {
  identifier: string;
  /** Canonical item type: vehicle, plate, firearm, bicycle, phone, electronics and so on. */
  itemType: string;
}

export const WatchButton: React.FC<WatchButtonProps> = ({ identifier, itemType }) => {
  const { user } = useUnifiedAuth();
  const { allowed, loading: accessLoading } = useStolenAlertsAccess();
  const [saving, setSaving] = useState(false);
  const [watching, setWatching] = useState(false);
  const [opening, setOpening] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const clean = identifier.replace(/\s+/g, '').toUpperCase();

  if (!user || accessLoading) return null;

  const startMonthly = async () => {
    if (opening) return;
    setOpening(true);
    setCheckoutError(null);
    try {
      let fingerprint: string | null = null;
      try { fingerprint = getOrCreateFingerprint(); } catch { fingerprint = null; }
      savePendingWatch(clean, itemType);
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { planName: 'Monthly', isSubscription: true, fingerprint },
      });
      if (error || typeof data?.url !== 'string' || !data.url.trim()) throw new Error('Checkout didn\'t open. Tap the button again.');
      trackCheckout('monthly');
      window.location.href = data.url;
    } catch (e) {
      trackFunnelStage('checkout_failed');
      setCheckoutError(e instanceof Error ? e.message : 'Checkout didn\'t open. Tap the button again.');
      setOpening(false);
    }
  };

  if (!allowed) {
    return (
      <section className="rounded-2xl border border-border bg-card/60 p-4 flex items-start gap-3">
        <Lock className="h-5 w-5 mt-0.5 shrink-0 text-muted-foreground" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Get a stolen alert for this item</p>
          <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
            We'll re-check it every morning for 30 days and email you if it's reported stolen. Alerts come with the
            $10 monthly plan, which also gives you unlimited checks and certificates. Cancel anytime.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button size="sm" onClick={startMonthly} disabled={opening}>
              {opening ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" aria-hidden /> : <Bell className="mr-2 h-3.5 w-3.5" aria-hidden />}
              Turn on alerts for $10 a month
            </Button>
            <Link to="/stolen-alerts" className="text-sm text-primary underline">How stolen alerts work</Link>
          </div>
          {checkoutError && <p className="mt-2 text-sm text-red-500">{checkoutError}</p>}
        </div>
      </section>
    );
  }

  const watch = async () => {
    setSaving(true);
    try {
      const { data: existing } = await supabase
        .from('user_watchlist')
        .select('id')
        .eq('user_id', user.id)
        .eq('identifier', clean)
        .limit(1);
      if (existing && existing.length > 0) {
        setWatching(true);
        toast.message("You're already watching this one.");
        return;
      }
      const { error } = await supabase.from('user_watchlist').insert({
        user_id: user.id,
        item_type: itemType,
        identifier: clean,
        description: 'Added from a check',
        alert_email: true,
      } as any);
      if (error) throw error;
      setWatching(true);
      toast.success("Stolen alert is on. We'll email you if it's reported stolen.");
    } catch (err: any) {
      toast.error(err?.message ? `Couldn't add it: ${err.message}` : "Couldn't add it. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-border bg-card/60 p-4 flex items-start gap-3">
      {watching ? (
        <BellRing className="h-5 w-5 mt-0.5 shrink-0 text-primary" aria-hidden />
      ) : (
        <Bell className="h-5 w-5 mt-0.5 shrink-0 text-muted-foreground" aria-hidden />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">
          {watching ? 'Stolen alert is on' : 'Want a heads-up if this is reported stolen?'}
        </p>
        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
          {watching
            ? "We'll re-check this item every morning for 30 days and email you if it's reported stolen. You can turn it off in your dashboard."
            : "We'll re-check this item every morning for 30 days and email you if it's reported stolen."}
        </p>
        {!watching && (
          <Button size="sm" variant="secondary" className="mt-3" onClick={watch} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" aria-hidden /> : <Bell className="mr-2 h-3.5 w-3.5" aria-hidden />}
            Alert me if this is reported stolen
          </Button>
        )}
      </div>
    </section>
  );
};

export default WatchButton;
