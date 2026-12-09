/**
 * Payment Success Page
 * Clear confirmation after successful payment
 */

import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from '@/lib/router-compat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, Shield, ArrowRight, Download, Loader2, PartyPopper } from 'lucide-react';
import { PageSEO } from '@/components/seo/PageSEO';
import { supabase } from '@/integrations/supabase/client';
import confetti from 'canvas-confetti';
import { getOrCreateFingerprint } from '@/hooks/useVerifyGate';
import { takePendingCheck, clearPendingCheck, pendingCheckUrl, type PendingCheck } from '@/lib/pendingCheck';
import { takePendingWatch } from '@/lib/pendingWatch';
import { trackConfirmedPurchase } from '@/lib/funnelAnalytics';
import { MAX_PAYMENT_STATUS_RETRIES, shouldRetryPaymentStatusError } from '@/lib/paymentStatusRetry';

const PaymentSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Verifying payment…');
  const [paymentDetails, setPaymentDetails] = useState<{
    amount?: string;
    planName?: string;
    verificationId?: string;
  }>({});

  const sessionId = searchParams.get('session_id');
  const isBusiness = searchParams.get('plan') === 'business';
  const verificationId = searchParams.get('verification_id');
  // Oct 5 2026: the item the visitor paid to check (saved before checkout), so we can run it now.
  const [pending, setPending] = useState<PendingCheck | null>(null);
  // Dec 8 2026: the item someone wanted a stolen alert for when they started the monthly plan.
  const [alertOn, setAlertOn] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setPending(takePendingCheck());
    function retry(attempt: number) {
      timer = setTimeout(() => verify(attempt + 1), 2000);
    }
    async function verify(attempt = 0) {
      if (!sessionId) { setStatusMessage('No payment session was provided.'); setIsLoading(false); return; }
      try {
        const { data, error } = await supabase.functions.invoke('create-checkout', { body: {
          action: 'payment_status', sessionId, fingerprint: getOrCreateFingerprint(),
        } });
        if (cancelled) return;
        if (error) throw error;
        if (data?.ready) {
          if (data.purchase) trackConfirmedPurchase(data.purchase);
          void turnOnPendingAlert();
          setReady(true); setStatusMessage('Payment confirmed. Your purchase is active.'); setIsLoading(false);
          confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } }); return;
        }
        if (attempt < MAX_PAYMENT_STATUS_RETRIES && data?.status !== 'expired') {
          retry(attempt); return;
        }
        setStatusMessage(data?.paid ? 'Payment received. Your check is still being activated. Please refresh shortly or contact support.' : 'Payment has not been confirmed. Return to verification to try checkout again.');
      } catch (error) {
        if (cancelled) return;
        if (shouldRetryPaymentStatusError(error, attempt)) {
          retry(attempt); return;
        }
        setStatusMessage('We could not verify payment yet. Please refresh or contact support before paying again.');
      }
      if (!cancelled) setIsLoading(false);
    }
    async function turnOnPendingAlert() {
      const watch = takePendingWatch();
      if (!watch) return;
      try {
        const { data: auth } = await supabase.auth.getUser();
        const userId = auth?.user?.id;
        if (!userId) return;
        const { data: existing } = await supabase
          .from('user_watchlist')
          .select('id')
          .eq('user_id', userId)
          .eq('identifier', watch.identifier)
          .limit(1);
        if (!existing || existing.length === 0) {
          const { error } = await supabase.from('user_watchlist').insert({
            user_id: userId,
            item_type: watch.itemType,
            identifier: watch.identifier,
            description: 'Added from a check',
            alert_email: true,
          } as any);
          if (error) return;
        }
        if (!cancelled) setAlertOn(watch.identifier);
      } catch {
        /* the alert button on the result still works after payment */
      }
    }
    void verify();
    return () => { cancelled = true; if (timer) clearTimeout(timer); };

  }, [sessionId, verificationId]);

  const handleContinue = () => {
    if (pending) {
      clearPendingCheck();
      navigate(pendingCheckUrl(pending));
    } else if (verificationId) {
      navigate(`/verify?verification_id=${verificationId}`);
    } else {
      navigate('/verify');
    }
  };

  return (
    <>
      <PageSEO
        title="Payment Successful | SafeOrStolen"
        description="Your payment was successful. Continue to your verification."
        canonical="/payment-success"
      />

      <div className="container mx-auto px-4 py-16 max-w-lg">
        <Card className="border-2 border-accent/30 bg-gradient-to-br from-accent/5 via-background to-primary/5">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center mb-4">
              <CheckCircle className="w-10 h-10 text-accent" />
            </div>
            <CardTitle className="text-2xl font-bold text-accent flex items-center justify-center gap-2">
              <PartyPopper className="w-6 h-6" />
              {ready ? 'Payment confirmed' : 'Checking your payment'}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : !ready ? (
              <p className="text-center text-muted-foreground">{statusMessage}</p>
            ) : (
              <>
                {/* Payment summary */}
                <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Product</span>
                    <span className="font-medium">{isBusiness ? 'SafeOrStolen Business plan' : pending ? `Full check for ${pending.q}` : 'SafeOrStolen purchase'}</span>
                  </div>
                  {sessionId && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Transaction ID</span>
                      <span className="font-mono text-xs">{sessionId.slice(-12)}</span>
                    </div>
                  )}
                </div>

                {alertOn && (
                  <div className="rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm">
                    <p className="font-medium">Stolen alert is on for {alertOn}</p>
                    <p className="text-muted-foreground mt-1">
                      We'll re-check it every morning for 30 days and email you if it's reported stolen. You can turn it
                      off in your dashboard.
                    </p>
                  </div>
                )}

                {/* What's next */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-center">What's Next?</h3>
                  
                  <div className="flex items-start gap-3 p-3 bg-primary/5 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <Shield className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{pending ? 'Your full check is ready to run' : 'Your purchase is active'}</p>
                      <p className="text-xs text-muted-foreground">
                        {pending
                          ? 'We saved the number you were checking. Run it now to get the full result, with the sources searched listed in the result.'
                          : 'Run your check now. Your result lists the sources searched for your item type.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* CTA */}
                <Button
                  onClick={handleContinue}
                  size="lg"
                  className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90"
                >
                  {pending ? 'Run my full check now' : 'Start checking'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>

                {/* Receipt */}
                <p className="text-center text-xs text-muted-foreground">
                  Stripe provides your payment receipt.
                  <br />
                  Need help? <a href="/contact" className="text-primary hover:underline">Contact support</a>
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default PaymentSuccessPage;
