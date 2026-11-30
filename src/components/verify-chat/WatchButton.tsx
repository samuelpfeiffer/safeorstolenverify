import React, { useState } from 'react';
import { Bell, BellRing, Loader2, Lock } from 'lucide-react';
import { Link } from '@/lib/router-compat';
import { useStolenAlertsAccess } from '@/hooks/useStolenAlertsAccess';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';

/**
 * Stolen alerts (Nov 30 2026: a subscription feature, owner's decision). Subscribers tap
 * "Alert me if this is reported stolen" to add the item to their watchlist; everyone else sees
 * that alerts come with the monthly plan, with a link to the plans.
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
  const clean = identifier.replace(/\s+/g, '').toUpperCase();

  if (!user || accessLoading) return null;

  if (!allowed) {
    return (
      <section className="rounded-2xl border border-border bg-card/60 p-4 flex items-start gap-3">
        <Lock className="h-5 w-5 mt-0.5 shrink-0 text-muted-foreground" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Get a stolen alert for this item</p>
          <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
            Stolen alerts come with the monthly plan. We re-check a saved item every morning for 30 days and email you
            if it's reported stolen.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button asChild size="sm" variant="secondary">
              <Link to="/pricing">See plans</Link>
            </Button>
            <Link to="/stolen-alerts" className="text-sm text-primary underline">How stolen alerts work</Link>
          </div>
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
