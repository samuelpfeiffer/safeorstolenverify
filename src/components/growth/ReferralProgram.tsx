import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Gift, Copy, Check, Users, Award, Share2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/auth';
import { claimPendingInvite, getMyInviteCode, getMyReferralSummary, INVITE_BASE } from '@/features/referrals/api';

/**
 * Nov 30 2026: "Give a certificate, get a certificate". Each member gets a personal invite link.
 * When a friend signs up with it, both get a free $4.99 verification certificate (up to 25 friends).
 * Replaces the earlier card that promised "both benefit" without any reward behind it.
 */
export const ReferralProgram = () => {
  const { user } = useAuth();
  const [code, setCode] = useState<string | null>(null);
  const [friends, setFriends] = useState(0);
  const [credits, setCredits] = useState(0);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        // A member who signed up through someone's invite collects their gift here too.
        await claimPendingInvite();
        const c = await getMyInviteCode();
        const s = await getMyReferralSummary();
        if (cancelled) return;
        setCode(c);
        setFriends(s.friendsJoined);
        setCredits(s.credits);
      } catch {
        /* the card still shows how it works */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const link = code ? `${INVITE_BASE}${code}` : '';
  const shareText = "I check used stuff on SafeOrStolen before I buy it. Here's a free verification certificate for your first check:";

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      toast.success('Invite link copied');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Select the link and copy it');
    }
  };

  const share = async () => {
    if (!link) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'A free SafeOrStolen certificate', text: shareText, url: link });
        return;
      } catch {
        /* closed */
      }
    }
    copy();
  };

  return (
    <Card className="border-primary/30 overflow-hidden">
      <div className="bg-gradient-to-r from-primary/20 to-accent/20 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-background rounded-full">
            <Gift className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Give a certificate, get a certificate</h3>
            <p className="text-sm text-muted-foreground">
              When a friend signs up with your link, you both get a free $4.99 verification certificate.
            </p>
          </div>
        </div>
      </div>

      <CardContent className="pt-6 space-y-6">
        <div className="grid grid-cols-3 gap-4 text-center">
          {['Send your link', 'Your friend signs up', 'You each get a free certificate'].map((step, i) => (
            <div key={step} className="space-y-2">
              <div className="mx-auto w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                {i + 1}
              </div>
              <p className="text-xs text-muted-foreground">{step}</p>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="invite-link">Your invite link</label>
          <div className="flex gap-2">
            <Input id="invite-link" value={loading ? 'Making your link…' : link} readOnly className="bg-muted/50 text-sm" />
            <Button onClick={copy} variant="outline" size="icon" disabled={!link} aria-label="Copy invite link">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <Button onClick={share} className="w-full" disabled={!link}>
          <Share2 className="mr-2 h-4 w-4" />
          Share my link
        </Button>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-muted/30 rounded-lg p-4 text-center">
            <Users className="h-4 w-4 mx-auto text-muted-foreground" aria-hidden="true" />
            <div className="text-2xl font-bold tabular-nums mt-1">{friends}</div>
            <div className="text-xs text-muted-foreground">friends joined</div>
          </div>
          <div className="bg-muted/30 rounded-lg p-4 text-center">
            <Award className="h-4 w-4 mx-auto text-muted-foreground" aria-hidden="true" />
            <div className="text-2xl font-bold tabular-nums mt-1">{credits}</div>
            <div className="text-xs text-muted-foreground">free certificates ready</div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-center">
          Use a free certificate on any check you ran while signed in: open the check's record and choose "Use a free certificate".
          Up to 25 friends.
        </p>
      </CardContent>
    </Card>
  );
};
