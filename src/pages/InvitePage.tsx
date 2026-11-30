import React, { useEffect, useState } from 'react';
import { Award, CheckCircle, Loader2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageSEO } from '@/components/seo/PageSEO';
import { Link, useParams } from '@/lib/router-compat';
import { useAuth } from '@/lib/auth';
import { claimPendingInvite, normalizeInviteCode, rememberInviteCode, type ClaimResult } from '@/features/referrals/api';

// Nov 30 2026: landing page for invite links. A friend opens safeorstolen.com/invite/<code>, signs up,
// and both of them get a free $4.99 verification certificate. Not indexed: one page per member.

const MESSAGES: Partial<Record<ClaimResult, string>> = {
  ok: 'Your free certificate is waiting in your account. Run your first check, then get its certificate at no charge.',
  already_claimed: 'Your account already has its invite gift. Your free certificate is waiting for your next check.',
  own_code: "This is your own invite link. Send it to a friend: when they sign up, you'll both get a free certificate.",
  not_new: 'Invite gifts are for new accounts. Your account is already set up, so you can run a check any time.',
  unknown_code: "We couldn't find this invite. You can still sign up and run your first check free.",
  email_not_confirmed: 'Confirm your email from the message we sent you, then open this link again to collect your free certificate.',
};

const InvitePage: React.FC = () => {
  const { code: raw = '' } = useParams<{ code: string }>();
  const code = normalizeInviteCode(raw);
  const { user, initialized } = useAuth();
  const [result, setResult] = useState<ClaimResult | null>(null);
  const [working, setWorking] = useState(false);

  useEffect(() => {
    if (code) rememberInviteCode(code);
  }, [code]);

  useEffect(() => {
    if (!initialized || !user || !code || result) return;
    setWorking(true);
    claimPendingInvite()
      .then((r) => setResult(r ?? 'already_claimed'))
      .finally(() => setWorking(false));
  }, [initialized, user, code, result]);

  const signUpHref = `/auth?mode=signup&redirect=${encodeURIComponent(`/invite/${code ?? ''}`)}`;

  return (
    <>
      <PageSEO
        title="A Free Verification Certificate From a Friend | SafeOrStolen"
        description="A friend sent you a free SafeOrStolen verification certificate. Sign up, check a serial number, IMEI or VIN, and get the dated certificate at no charge."
        canonical="/invite"
        noIndex
      />
      <div className="max-w-xl mx-auto px-4 pt-28 pb-16 text-center space-y-8">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
          <Award className="w-10 h-10 text-primary" aria-hidden="true" />
        </div>
        <header className="space-y-3">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">A friend sent you a free certificate</h1>
          <p className="text-muted-foreground">
            SafeOrStolen checks a serial number, IMEI, VIN or plate against theft reports in a few seconds. Sign up and your
            first check is free. Your friend's gift covers the $4.99 verification certificate too: a dated record with its own
            link that shows buyers or sellers the check you ran.
          </p>
        </header>

        {!code && (
          <p className="text-muted-foreground">This invite link looks incomplete. You can still sign up and run your first check free.</p>
        )}

        {code && (!initialized || working) && (
          <p className="flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> Setting up your gift…
          </p>
        )}

        {code && initialized && !user && (
          <div className="space-y-3">
            <Button asChild size="lg" className="w-full">
              <a href={signUpHref}>
                Sign up and claim my free certificate <ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" />
              </a>
            </Button>
            <p className="text-sm text-muted-foreground">
              Already have an account?{' '}
              <a href={`/auth?redirect=${encodeURIComponent(`/invite/${code}`)}`} className="text-primary hover:underline">Sign in</a>
            </p>
          </div>
        )}

        {result && (
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-5 space-y-4">
            <p className="flex items-start gap-2 text-left text-foreground">
              <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <span>{MESSAGES[result] ?? MESSAGES.ok}</span>
            </p>
            <Button asChild className="w-full">
              <Link to="/verify">Run a check <ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" /></Link>
            </Button>
          </div>
        )}

        <ul className="text-left text-sm text-muted-foreground space-y-2 list-disc pl-5">
          <li>Checks phones, cars, guns, bikes, tools, consoles, laptops and more, nationwide.</li>
          <li>Every check is saved to your account with its date and the records searched.</li>
          <li>Invite your own friends from your dashboard: each one who joins gives you another free certificate.</li>
        </ul>
      </div>
    </>
  );
};

export default InvitePage;
