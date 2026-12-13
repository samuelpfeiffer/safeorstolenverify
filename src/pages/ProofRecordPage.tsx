import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from '@/lib/router-compat';
import { ShieldCheck, Loader2, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { claimPendingInvite, getMyReferralSummary, redeemCertificateCredit } from '@/features/referrals/api';
import { PageSEO } from '@/components/seo/PageSEO';
import { ProofDisclaimer } from '@/components/proof/ProofDisclaimer';
import { CertificateShareKit } from '@/components/proof/CertificateShareKit';
import { getPublicProofRecord, getProofPaidAt, type PublicProofRecord } from '@/features/proof/api';
import { PROOF_CATEGORY_LABELS, PROOF_RESULT_LABELS } from '@/features/proof/constants';
import { trackCheckout, trackFunnelStage } from '@/lib/funnelAnalytics';

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="py-3 border-b border-border last:border-0">
    <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</dt>
    <dd className="mt-1 text-sm text-foreground break-words">{children}</dd>
  </div>
);

const ProofRecordPage: React.FC = () => {
  const { id = '' } = useParams();
  const [record, setRecord] = useState<PublicProofRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const openingCheckout = useRef(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [confirmationAttempt, setConfirmationAttempt] = useState(0);
  const [confirmationDelayed, setConfirmationDelayed] = useState(false);
  const returningFromPayment = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('paid') === '1';
  const pendingProofId = record && !record.paid_at && !record.deleted_at && record.id === id.toUpperCase() ? record.id : null;
  // Nov 30 2026: free certificates earned from invites ("give a certificate, get a certificate").
  const { user } = useAuth();
  const [credits, setCredits] = useState(0);
  const [redeeming, setRedeeming] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const row = await getPublicProofRecord(id);
        if (!cancelled) setRecord(row);
      } catch (err) {
        console.error('[ProofRecordPage] lookup failed', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // The Stripe return URL is a hint. Only the server can confirm that the certificate was issued.
  useEffect(() => {
    setConfirmationDelayed(false);
    if (!pendingProofId || !returningFromPayment) return;
    let stopped = false;
    let nextPoll: ReturnType<typeof setTimeout>;
    const deadline = setTimeout(() => {
      stopped = true;
      clearTimeout(nextPoll);
      setConfirmationDelayed(true);
    }, 30_000);
    const poll = async () => {
      const paidAt = await getProofPaidAt(pendingProofId).catch(() => null);
      if (stopped) return;
      if (paidAt) {
        clearTimeout(deadline);
        setRecord(current => current?.id === pendingProofId ? { ...current, paid_at: paidAt } : current);
        return;
      }
      nextPoll = setTimeout(poll, 2_000);
    };
    void poll();
    return () => {
      stopped = true;
      clearTimeout(deadline);
      clearTimeout(nextPoll);
    };
  }, [pendingProofId, returningFromPayment, confirmationAttempt]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    claimPendingInvite()
      .then(() => getMyReferralSummary())
      .then((sum) => { if (!cancelled) setCredits(sum.credits); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [user]);

  const applyFreeCertificate = async () => {
    if (!record) return;
    setRedeeming(true);
    setPayError(null);
    try {
      const result = await redeemCertificateCredit(record.id);
      if (result === 'ok' || result === 'already_issued') {
        const paidAt = await getProofPaidAt(record.id).catch(() => null);
        setRecord({ ...record, paid_at: paidAt ?? new Date().toISOString() });
        setCredits((c) => Math.max(0, c - (result === 'ok' ? 1 : 0)));
      } else if (result === 'not_yours') {
        setPayError('Free certificates work on checks you ran while signed in to this account.');
      } else {
        setPayError('Your free certificate could not be applied. You can still get the certificate below.');
      }
    } catch {
      setPayError('Your free certificate could not be applied. You can still get the certificate below.');
    } finally {
      setRedeeming(false);
    }
  };

  const pay = async () => {
    if (!record || openingCheckout.current) return;
    openingCheckout.current = true;
    setPaying(true);
    setPayError(null);
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { product: 'certificate', proofId: record.id },
      });
      if (error || typeof data?.url !== 'string' || !data.url.trim()) throw new Error('Checkout unavailable');
      if (data.sessionId && !data.alreadyPaid) trackCheckout('certificate');
      window.location.href = data.url;
    } catch {
      trackFunnelStage('certificate_checkout_failed');
      setPayError('Could not open checkout. Please try again.');
      openingCheckout.current = false;
      setPaying(false);
    }
  };

  const created = record ? new Date(record.created_at) : null;
  const isDeleted = !!record?.deleted_at;
  const isIssued = !!record?.paid_at;

  return (
    <>
      <PageSEO
        title="Verification Record — SafeOrStolen"
        description="A timestamped SafeOrStolen record of a database search performed before a purchase."
        canonical={`/proof/${id}`}
        noIndex
      />

      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-12 max-w-2xl">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
            Verification Record
          </h1>
          <p className="text-sm text-muted-foreground mb-8 font-mono">{id}</p>

          {loading && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" /> Loading record…
            </div>
          )}

          {!loading && !record && (
            <p className="text-muted-foreground">No record exists with this ID.</p>
          )}

          {!loading && record && (
            <div className="space-y-8">
              {isDeleted && (
                <p className="rounded-xl border border-border bg-muted/40 p-4 text-sm text-foreground">
                  This record was deleted by its holder
                </p>
              )}

              {!isDeleted && !isIssued && (
                <div className="rounded-xl border-2 border-primary/40 bg-card/60 p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-primary" aria-hidden="true" />
                    <span className="font-semibold text-foreground">
                      {returningFromPayment ? 'Confirming your certificate' : 'This certificate has not been issued yet'}
                    </span>
                  </div>
                  {returningFromPayment ? confirmationDelayed ? (
                    <div className="space-y-3" role="status">
                      <p className="text-sm text-muted-foreground">
                        Your certificate is still pending. If you have a Stripe receipt and the certificate stays pending,{' '}
                        <a href="mailto:safeorstolenmail@gmail.com" className="text-primary underline">email support</a>{' '}
                        with the record ID above.
                      </p>
                      <Button onClick={() => setConfirmationAttempt(attempt => attempt + 1)}>Check again</Button>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground flex items-center gap-2" role="status">
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Waiting for payment confirmation…
                    </p>
                  ) : (
                    <>
                      <p className="text-sm text-muted-foreground">
                        A SafeOrStolen check was run on {created?.toLocaleDateString()}. Get the verification certificate
                        for $4.99 to show the full result, the records searched and the tamper-evident hash at this link.
                      </p>
                      {credits > 0 && (
                        <Button onClick={applyFreeCertificate} disabled={redeeming || paying} variant="secondary" className="w-full">
                          {redeeming ? <Loader2 className="w-4 h-4 animate-spin" /> : `Use a free certificate (${credits} left)`}
                        </Button>
                      )}
                      <Button onClick={pay} disabled={paying || redeeming} className="w-full">
                        {paying ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Get the certificate — $4.99'}
                      </Button>
                      {payError && <p className="text-xs text-red-500" role="alert">{payError}</p>}
                    </>
                  )}
                </div>
              )}

              {!isDeleted && isIssued && (
                <div className="rounded-xl border-2 border-primary/40 bg-card/60 p-5">
                  <div className="flex items-center gap-2 mb-4">
                    <ShieldCheck className="w-4 h-4 text-primary" aria-hidden="true" />
                    <span className="text-sm font-semibold text-foreground">
                      Verified by SafeOrStolen
                    </span>
                  </div>

                  <dl>
                    <Row label="Record ID">
                      <span className="font-mono">{record.id}</span>
                    </Row>
                    <Row label="Check date (UTC)">
                      <span className="font-mono">
                        {created?.toISOString().replace('.000', '')}
                      </span>
                    </Row>
                    <Row label="Check date (local)">{created?.toLocaleString()}</Row>
                    <Row label="Category">{PROOF_CATEGORY_LABELS[record.category]}</Row>
                    <Row label="Result">
                      {PROOF_RESULT_LABELS[record.result] ?? record.result}
                    </Row>
                    <Row label="Masked identifier">
                      <span className="font-mono">{record.identifier_masked}</span>
                    </Row>
                    {(() => {
                      const BUYER = 'Checked by buyer: ';
                      const ours = record.databases_queried.filter((d) => !d.startsWith(BUYER));
                      const buyer = record.databases_queried
                        .filter((d) => d.startsWith(BUYER))
                        .map((d) => d.slice(BUYER.length));
                      return (
                        <>
                          <Row label={buyer.length ? 'Checked by SafeOrStolen' : 'Databases queried'}>
                            {ours.length ? (
                              <ul className="list-disc pl-5 space-y-1">
                                {ours.map((d) => (
                                  <li key={d}>{d}</li>
                                ))}
                              </ul>
                            ) : (
                              'Not recorded'
                            )}
                          </Row>
                          {buyer.length > 0 && (
                            <Row label="Checked by the buyer">
                              <ul className="list-disc pl-5 space-y-1">
                                {buyer.map((d) => (
                                  <li key={d}>{d}</li>
                                ))}
                              </ul>
                            </Row>
                          )}
                        </>
                      );
                    })()}
                    <Row label="Record hash (SHA-256)">
                      <span className="font-mono text-xs break-all">{record.record_hash}</span>
                    </Row>
                  </dl>
                  {/* Nov 27 2026: the full report includes a PDF; the browser's print dialog saves this page as one. */}
                  <Button variant="outline" size="sm" className="w-full mt-4 print:hidden" onClick={() => window.print()}>
                    Download PDF
                  </Button>
                </div>
              )}

              {/* Nov 30 2026: seller share kit (listing picture + line) on issued, non-flagged certificates. */}
              {!isDeleted && isIssued && record.result !== 'flagged' && <CertificateShareKit record={record} />}

              {/* The reviewed disclaimer states the item was not found, so it is not shown on a flagged result. */}
              {record.result !== 'flagged' ? (
                <ProofDisclaimer />
              ) : (
                <p className="text-xs text-muted-foreground leading-relaxed">
                  This record confirms that a search was performed on the date shown and that a theft or loss report
                  matched it. It is not a finding by law enforcement. Contact your local police before taking any action.
                </p>
              )}

              <p className="text-xs text-muted-foreground">
                Learn more about{' '}
                <Link to="/proof-of-purchase" className="text-primary hover:underline">
                  proof of clean purchase
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ProofRecordPage;
