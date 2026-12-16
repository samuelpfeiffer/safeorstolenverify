import { useEffect, useRef, useState } from 'react';
import { Award, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { getOrCreateFingerprint } from '@/hooks/useVerifyGate';
import { useNavigate } from '@/lib/router-compat';
import { trackCheckout, trackFunnelStage } from '@/lib/funnelAnalytics';

/**
 * Offered under every check result (Oct 5 2026): a $4.99 certificate showing the
 * buyer or seller did their due diligence. Free for monthly members. The
 * certificate is built on the server from the saved check (/certificate-api).
 */
export function CertificateOffer({ checkId, sourceCount = 0, member = false, inChat = false }: {
  checkId?: string | null;
  sourceCount?: number;
  member?: boolean;
  inChat?: boolean;
}) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const opening = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (inChat && checkId) trackFunnelStage('certificate_offer_shown');
  }, [checkId, inChat]);

  if (!checkId) return null;

  const getCertificate = async () => {
    if (opening.current) return;
    opening.current = true;
    setBusy(true);
    setError(null);
    try {
      const { data: s } = await supabase.auth.getSession();
      const token = s.session?.access_token;
      let fingerprint: string | null = null;
      try { fingerprint = getOrCreateFingerprint(); } catch { fingerprint = null; }

      const res = await fetch('/certificate-api', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ checkId, fingerprint }),
      });
      const cert = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(cert?.error || 'Could not create the certificate.');

      if (cert.paid) {
        navigate(`/proof/${cert.id}`);
        return;
      }
      const { data, error: payErr } = await supabase.functions.invoke('create-checkout', {
        body: {
          product: 'certificate',
          proofId: cert.id,
          fingerprint,
          ...(inChat ? { offerSource: 'verify_chat' } : {}),
        },
      });
      if (payErr || !data?.url) throw new Error('Could not open checkout. Please try again.');
      if (data.sessionId && !data.alreadyPaid) trackCheckout('certificate');
      window.location.href = data.url;
    } catch (e) {
      trackFunnelStage('certificate_checkout_failed');
      setError(e instanceof Error ? e.message : 'Something went wrong.');
      opening.current = false;
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-primary/40 bg-primary/5 p-4 space-y-2">
      <div className="flex items-start gap-3">
        <Award className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-sm">
            {member ? 'Full report included in your plan' : 'Save a dated report of this check'}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {sourceCount > 0 ? `The full list of the ${sourceCount} sources searched, ` : 'The full list of sources searched, '}
            the result, a PDF, and a dated, tamper-evident certificate with its own link that shows you checked this
            item before the sale. Share it with the buyer or seller, or keep it with your receipt.
            {!member && ' $4.99 one time, or included with the $10/month plan.'}
          </p>
        </div>
      </div>
      <Button size="sm" className="w-full" onClick={getCertificate} disabled={busy}>
        {busy ? <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Preparing…</> : member ? 'Open my full report' : 'Get the full report'}
      </Button>
      {error && <p role="alert" className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

export default CertificateOffer;
