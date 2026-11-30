/**
 * Email sign-up, served by the app's own backend.
 *
 * Nov 30 2026: email sign-ups had been failing since late August. Supabase's built-in mail
 * sender answers "429: email rate limit exceeded" after a couple of emails an hour, and when it
 * does, Supabase drops the new account. Google sign-ups were fine, so only people without Google
 * were turned away.
 *
 * This route creates the account itself and sends the confirmation through Resend from
 * noreply@safeorstolen.com, which has no hourly cap:
 *   1. auth.admin.generateLink({ type: 'signup' }) creates the account (not yet confirmed) and
 *      returns its confirmation link, without Supabase sending any email.
 *   2. The link goes out through Resend. The person confirms, lands back on their check signed in.
 *   A second call with the same email and password sends a fresh link (the "Resend email" button).
 *   3. If Resend can't send, the backend's mailer tries the business mailbox (see
 *      supabase/functions/_shared/mailer.ts). If that can't send either, the account is
 *      confirmed here so the person can start right away instead of being turned away.
 * The answer says which happened: { status: 'check_email' } or { status: 'ready' }.
 *
 * Limits: 5 sign-ups per connection per day (hashed, never raw), plus the usual input checks.
 */

import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

const RESEND_FROM_DEFAULT = 'SafeOrStolen <noreply@safeorstolen.com>';
const MAX_PER_IP_PER_DAY = 5;

const bodySchema = z
  .object({
    action: z.literal('signup'),
    email: z.string().trim().toLowerCase().email().max(254),
    password: z.string().min(6).max(128).optional(),
    fullName: z.string().trim().max(120).optional(),
    redirect: z.string().max(500).optional(),
    website: z.string().max(200).optional(), // honeypot: real people never fill this in
  })
  .strict();

function safeRedirect(origin: string, raw?: string): string {
  const base = `${origin}/auth?verified=true`;
  if (!raw) return base;
  try {
    const decoded = decodeURIComponent(raw);
    if (decoded.startsWith('/') && !decoded.startsWith('//')) {
      return `${base}&redirect=${encodeURIComponent(decoded)}`;
    }
  } catch {
    /* fall through */
  }
  return base;
}

function esc(v: string) {
  return v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function confirmationEmail(link: string, firstName: string | null) {
  const hi = firstName ? `Hi ${esc(firstName)},` : 'Hi,';
  const html = `<p>${hi}</p>
<p>Tap the button below to confirm your email and finish setting up your SafeOrStolen account. You'll go straight back to your check, signed in.</p>
<p><a href="${esc(link)}" style="display:inline-block;padding:12px 20px;background:#f97316;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:600">Confirm my email</a></p>
<p>If the button doesn't work, copy this link into your browser:<br/>${esc(link)}</p>
<p>If you didn't sign up for SafeOrStolen, you can ignore this email.</p>
<p>SafeOrStolen<br/>Peoria, AZ</p>`;
  const text = `${hi.replace(/&#\d+;/g, '')}\n\nConfirm your email to finish setting up your SafeOrStolen account:\n${link}\n\nIf you didn't sign up for SafeOrStolen, you can ignore this email.\n\nSafeOrStolen, Peoria, AZ`;
  return { subject: 'Confirm your SafeOrStolen account', html, text };
}

async function sendViaResend(to: string, mail: { subject: string; html: string; text: string }): Promise<boolean> {
  const apiKey = process.env['RESEND_API_KEY'];
  if (!apiKey) return false;
  const from = process.env['RESEND_FROM'] || RESEND_FROM_DEFAULT;
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from, to: [to], reply_to: 'safeorstolenmail@gmail.com', ...mail }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => '');
      console.error('[signup-api] Resend refused the email:', res.status, detail.slice(0, 300));
      return false;
    }
    return true;
  } catch (err) {
    console.error('[signup-api] Resend request failed:', err instanceof Error ? err.message : String(err));
    return false;
  }
}

/**
 * Nov 30 2026: if Resend can't send, hand the email to the backend's shared mailer, which can send
 * from the business mailbox (info@safeorstolen.com) once that is set up and switched on. It only
 * accepts known kinds of email, and only with the private key kept in app_config.
 */
async function sendViaMailbox(
  admin: any,
  to: string,
  mail: { subject: string; html: string; text: string },
): Promise<boolean> {
  const url = process.env['SUPABASE_URL'];
  if (!url) return false;
  try {
    const { data: cfg } = await admin.from('app_config').select('value').eq('key', 'watchlist_cron_secret').maybeSingle();
    if (!cfg?.value) return false;
    const res = await fetch(`${url}/functions/v1/check-watchlist-matches`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-watch-secret': cfg.value },
      body: JSON.stringify({ mode: 'send-mail', mail: { kind: 'signup-confirmation', to, ...mail } }),
    });
    const out = (await res.json().catch(() => null)) as { ok?: boolean; errors?: string[] } | null;
    if (!out?.ok) console.error('[signup-api] mailbox send failed:', (out?.errors ?? []).join(' | ') || res.status);
    return Boolean(out?.ok);
  } catch (err) {
    console.error('[signup-api] mailbox send request failed:', err instanceof Error ? err.message : String(err));
    return false;
  }
}

export const Route = createFileRoute('/signup-api')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const json = (body: unknown, status = 200) =>
          new Response(JSON.stringify(body), {
            status,
            headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
          });

        try {
          const origin = new URL(request.url).origin;
          const reqOrigin = request.headers.get('origin');
          if (reqOrigin && reqOrigin !== origin) return json({ error: 'Request origin not allowed.' }, 403);

          const raw = await request.text();
          if (raw.length > 4000) return json({ error: 'Request too large.' }, 413);
          const parsed = bodySchema.safeParse(JSON.parse(raw || '{}'));
          if (!parsed.success) return json({ error: 'Please check your email and password and try again.' }, 400);
          const body = parsed.data;
          if (body.website) return json({ status: 'check_email' }); // quietly ignore bots

          const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
          const signals = await import('@/lib/verification/searchSignals.server');

          const clientIp =
            request.headers.get('cf-connecting-ip') ||
            request.headers.get('x-real-ip') ||
            request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
            null;
          const ipHash = clientIp ? await signals.hashValue(`signup:${clientIp}`) : null;
          if (ipHash) {
            const since = new Date(Date.now() - 24 * 3600_000).toISOString();
            const { count } = await (supabaseAdmin as any)
              .from('signup_attempts')
              .select('id', { count: 'exact', head: true })
              .eq('ip_hash', ipHash)
              .gte('created_at', since);
            if ((count ?? 0) >= MAX_PER_IP_PER_DAY) {
              return json({ error: 'Too many sign-ups from this connection today. Please try again tomorrow, or continue with Google.' }, 429);
            }
            await (supabaseAdmin as any).from('signup_attempts').insert({ ip_hash: ipHash, action: body.action });
          }

          const redirectTo = safeRedirect(origin, body.redirect);
          const firstName = body.fullName ? body.fullName.split(/\s+/)[0] || null : null;

          if (!body.password) return json({ error: 'Please choose a password.' }, 400);

          const { data: link, error } = await supabaseAdmin.auth.admin.generateLink({
            type: 'signup',
            email: body.email,
            password: body.password,
            options: {
              redirectTo,
              data: { full_name: body.fullName ?? '', signup_path: 'signup-api' },
            },
          });
          if (error || !link?.user) {
            const msg = (error?.message || '').toLowerCase();
            if (msg.includes('already') || msg.includes('registered') || msg.includes('exists')) {
              return json({ error: 'You already have an account with this email. Sign in instead, or continue with Google.' }, 409);
            }
            if (msg.includes('password')) return json({ error: 'Password must be at least 6 characters' }, 400);
            console.error('[signup-api] generateLink failed:', error?.message);
            return json({ error: 'Sign up failed. Please try again, or continue with Google.' }, 500);
          }

          const mail = confirmationEmail(link.properties.action_link, firstName);
          const sent =
            (await sendViaResend(body.email, mail)) || (await sendViaMailbox(supabaseAdmin, body.email, mail));
          if (sent) return json({ status: 'check_email' });

          // The email couldn't go out. Don't turn the person away: confirm the account now.
          const { error: confirmErr } = await supabaseAdmin.auth.admin.updateUserById(link.user.id, {
            email_confirm: true,
            user_metadata: {
              ...(link.user.user_metadata ?? {}),
              email_confirmed_without_link: true,
            },
          });
          if (confirmErr) {
            console.error('[signup-api] confirm fallback failed:', confirmErr.message);
            return json({ error: 'Sign up failed. Please try again, or continue with Google.' }, 500);
          }
          return json({ status: 'ready' });
        } catch (err) {
          console.error('[signup-api] error:', err instanceof Error ? err.message : String(err));
          return json({ error: 'Sign up failed. Please try again, or continue with Google.' }, 500);
        }
      },
    },
  },
});
