import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { getCorsHeaders, handleCorsPreFlight } from '../_shared/cors.ts';
import { sendMail, viaSmtp, probeSmtp, smtpSettings } from '../_shared/mailer.ts';

interface CheckMatchesRequest {
  stolenItemId: string;
}

serve(async (req: Request): Promise<Response> => {
  const corsPreFlight = handleCorsPreFlight(req);
  if (corsPreFlight) return corsPreFlight;
  const corsHeaders = getCorsHeaders(req.headers.get('origin'));
  const jsonHeaders = { ...corsHeaders, "Content-Type": "application/json" };

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    // --- DAILY RE-CHECK MODE (Sept 28 2026) ---
    // Called by pg_cron with the private watchlist secret. Re-checks each watched item
    // against real sources and emails the owner ONCE if it is reported stolen.
    const peek = await req.clone().json().catch(() => ({}));
    if (['sweep', 'send-mail', 'mail-test', 'smtp-probe'].includes(peek?.mode)) {
      const admin = createClient(supabaseUrl, supabaseServiceKey);
      const { data: cfg } = await admin.from('app_config').select('value').eq('key', 'watchlist_cron_secret').maybeSingle();
      const given = req.headers.get('x-watch-secret') ?? '';
      if (!cfg?.value || given !== cfg.value) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: jsonHeaders });
      }
      if (peek.mode === 'sweep') {
        const summary = await runSweep(admin, supabaseUrl, supabaseAnonKey);
        return new Response(JSON.stringify({ success: true, ...summary }), { status: 200, headers: jsonHeaders });
      }
      if (peek.mode === 'smtp-probe') {
        return new Response(JSON.stringify(await probeSmtp(Number(peek.port) || undefined)), { status: 200, headers: jsonHeaders });
      }
      if (peek.mode === 'mail-test') {
        // Nov 30 2026: sends one note through the business mailbox to that same mailbox, to prove the
        // settings work before the site is switched over to it.
        const cfg = smtpSettings();
        if (!cfg.configured) {
          return new Response(JSON.stringify({ ok: false, error: 'SMTP_USER and SMTP_PASSWORD are not set yet' }), { status: 200, headers: jsonHeaders });
        }
        const err = await viaSmtp(admin, {
          kind: 'mail-test',
          to: cfg.user,
          subject: 'SafeOrStolen email test',
          html: '<p>This is a test from SafeOrStolen. If you can read it, the site can send email from this mailbox.</p>',
          text: 'This is a test from SafeOrStolen. If you can read it, the site can send email from this mailbox.',
          resendFrom: 'SafeOrStolen <support@safeorstolen.com>',
        });
        return new Response(JSON.stringify({ ok: !err, host: cfg.host, port: cfg.port, error: err ?? undefined }), { status: 200, headers: jsonHeaders });
      }
      // mode 'send-mail': the website's server sends the sign-up confirmation through here so it can
      // use the same mailbox fallback. Only known kinds are accepted, and only with the private secret.
      const ALLOWED = new Set(['signup-confirmation']);
      const m = peek.mail ?? {};
      if (!ALLOWED.has(m.kind) || typeof m.to !== 'string' || !m.to.includes('@') || typeof m.subject !== 'string' || typeof m.html !== 'string') {
        return new Response(JSON.stringify({ error: 'Bad request' }), { status: 400, headers: jsonHeaders });
      }
      const result = await sendMail(admin, {
        kind: m.kind,
        to: m.to,
        subject: m.subject.slice(0, 200),
        html: m.html.slice(0, 20000),
        text: typeof m.text === 'string' ? m.text.slice(0, 20000) : undefined,
        resendFrom: typeof m.resendFrom === 'string' ? m.resendFrom : 'SafeOrStolen <noreply@safeorstolen.com>',
        replyTo: 'safeorstolenmail@gmail.com',
      });
      return new Response(JSON.stringify(result), { status: 200, headers: jsonHeaders });
    }

    // --- Authentication: require signed-in caller ---
    const authHeader = req.headers.get('authorization') ?? '';
    if (!authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: jsonHeaders });
    }
    const authClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userErr } = await authClient.auth.getUser();
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: jsonHeaders });
    }
    const callerId = userData.user.id;

    const { stolenItemId }: CheckMatchesRequest = await req.json();
    if (!stolenItemId || typeof stolenItemId !== 'string') {
      return new Response(JSON.stringify({ error: "stolenItemId is required" }), { status: 400, headers: jsonHeaders });
    }

    // Use service role for privileged reads/writes AFTER we authorize the caller
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // --- Authorization: caller must own the stolen_items row.
    //     Also derive identifier/itemType from the DB — never trust client-supplied values,
    //     which prevents spamming other users with fabricated stolen-item alerts.
    const { data: stolenItem, error: stolenErr } = await supabase
      .from('stolen_items')
      .select('id, user_id, serial_number, imei, vin, item_type')
      .eq('id', stolenItemId)
      .maybeSingle();

    if (stolenErr || !stolenItem) {
      return new Response(JSON.stringify({ error: "Stolen item not found" }), { status: 404, headers: jsonHeaders });
    }
    if (stolenItem.user_id !== callerId) {
      return new Response(JSON.stringify({ error: "Forbidden: you do not own this report" }), { status: 403, headers: jsonHeaders });
    }

    const identifier: string = (stolenItem.serial_number || stolenItem.imei || stolenItem.vin || '').toString();
    const itemType: string = stolenItem.item_type || 'item';
    if (!identifier) {
      return new Response(JSON.stringify({ success: true, matchesFound: 0 }), { status: 200, headers: jsonHeaders });
    }

    console.log(`Checking watchlist matches for stolen_item ${stolenItemId}`);

    const { data: matches, error: matchError } = await supabase
      .from("user_watchlist")
      .select(`id, identifier, item_type, description, alert_email, user_id`)
      .eq("alert_email", true)
      .eq("identifier", identifier.trim().toUpperCase()); // exact match only (was substring)

    if (matchError) {
      console.error("Error finding matches:", matchError);
      return new Response(JSON.stringify({ error: "Failed to check watchlist" }), { status: 500, headers: jsonHeaders });
    }

    if (!matches || matches.length === 0) {
      return new Response(JSON.stringify({ success: true, matchesFound: 0 }), { status: 200, headers: jsonHeaders });
    }

    const userIds = [...new Set(matches.map((m) => m.user_id))];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, email, full_name, email_notifications_enabled")
      .in("id", userIds)
      .eq("email_notifications_enabled", true);

    const emailsSent: string[] = [];

    if (resendApiKey && profiles && profiles.length > 0) {
      const resend = new Resend(resendApiKey);
      // Escape any HTML-significant chars from DB-sourced values before embedding in email HTML.
      const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      const safeIdentifier = escapeHtml(identifier);
      const safeItemType = escapeHtml(itemType);

      for (const profile of profiles) {
        if (!profile.email) continue;
        try {
          await resend.emails.send({
            from: "SafeOrStolen <support@safeorstolen.com>",
            to: [profile.email],
            subject: `🚨 Watchlist Alert: Item Reported as Stolen`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h1 style="color: #ef4444;">⚠️ Watchlist Alert</h1>
                <p>Hi ${escapeHtml(profile.full_name || "there")},</p>
                <p>An item matching your watchlist has been reported as stolen:</p>
                <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 16px; margin: 20px 0;">
                  <p style="margin: 0;"><strong>Identifier:</strong> ${safeIdentifier}</p>
                  <p style="margin: 8px 0 0 0;"><strong>Type:</strong> ${safeItemType}</p>
                </div>
                <p>If you were considering purchasing an item with this identifier, we strongly recommend:</p>
                <ul>
                  <li>Do NOT proceed with the purchase</li>
                  <li>Report this to local authorities</li>
                  <li>Document any communications with the seller</li>
                </ul>
                <p style="margin-top: 24px;">
                  <a href="https://safeorstolen.com/verify?q=${encodeURIComponent(identifier)}"
                     style="background: #f97316; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                    View Full Verification Report
                  </a>
                </p>
                <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e5e5;">
                <p style="color: #737373; font-size: 12px;">
                  You received this because you have watchlist alerts enabled on SafeOrStolen.com.
                  <br><a href="https://safeorstolen.com/dashboard" style="color: #737373;">Manage your watchlist settings</a>
                </p>
              </div>
            `,
          });
          emailsSent.push(profile.email);
        } catch (emailError) {
          console.error(`Failed to send email to ${profile.email}:`, emailError);
        }
      }
    }

    await supabase.from("audit_logs").insert({
      action: "WATCHLIST_ALERT_SENT",
      table_name: "user_watchlist",
      user_id: callerId,
      new_values: {
        stolen_item_id: stolenItemId,
        matches_found: matches.length,
        emails_sent: emailsSent.length,
        timestamp: new Date().toISOString(),
      },
    });

    return new Response(
      JSON.stringify({ success: true, matchesFound: matches.length, emailsSent: emailsSent.length }),
      { status: 200, headers: jsonHeaders }
    );
  } catch (error) {
    console.error("Error in check-watchlist-matches:", error);
    return new Response(
      JSON.stringify({ error: (error instanceof Error ? error.message : String(error)) }),
      { status: 500, headers: jsonHeaders }
    );
  }
});


// ---------------------------------------------------------------------------
// Daily re-check ("Watch this") — Sept 28 2026
// ---------------------------------------------------------------------------
type CheckOutcome = { status: 'stolen' | 'unknown' | 'error'; source?: string; message?: string; sources: string[] };

function kindOf(itemType: string, identifier: string): 'vin' | 'plate' | 'firearm' | 'bicycle' | 'other' {
  const t = (itemType || '').toLowerCase();
  if (t.includes('gun') || t.includes('firearm') || t.includes('rifle') || t.includes('pistol')) return 'firearm';
  if (t.includes('bike') || t.includes('bicycle')) return 'bicycle';
  if (t.includes('plate')) return 'plate';
  if (t.includes('vehicle') || t.includes('car') || t.includes('vin') || t.includes('truck') || t.includes('motorcycle')) {
    return identifier.replace(/[\s-]/g, '').length === 17 ? 'vin' : 'plate';
  }
  return 'other';
}

async function callCheck(supabaseUrl: string, anonKey: string, fn: string, body: unknown): Promise<any | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 25000);
  try {
    const r = await fetch(`${supabaseUrl}/functions/v1/${fn}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${anonKey}`, 'apikey': anonKey, 'Origin': 'https://safeorstolen.com' },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const text = await r.text();
    return text ? JSON.parse(text) : null;
  } catch (e) {
    console.error(`[watch] ${fn} failed:`, e);
    return null;
  } finally { clearTimeout(t); }
}

async function checkOne(admin: any, supabaseUrl: string, anonKey: string, w: any): Promise<CheckOutcome> {
  const id = String(w.identifier || '').trim().toUpperCase();
  const sources: string[] = [];

  // 1. SafeOrStolen registry, exact match
  const { data: reg } = await admin
    .from('stolen_items')
    .select('id')
    .or(`serial_number.eq.${id},imei.eq.${id},vin.eq.${id}`)
    .limit(1);
  sources.push('SafeOrStolen registry');
  if (reg && reg.length > 0) {
    return { status: 'stolen', source: 'SafeOrStolen theft reports', sources };
  }

  // 2. Outside source for the item type
  const kind = kindOf(w.item_type, id);
  let res: any = null;
  if (kind === 'vin') res = await callCheck(supabaseUrl, anonKey, 'verify-vehicle', { identifier: id });
  else if (kind === 'plate') res = await callCheck(supabaseUrl, anonKey, 'verify-vehicle', { plate: id, state: 'AZ' });
  else if (kind === 'firearm') res = await callCheck(supabaseUrl, anonKey, 'verify-hotgunz', { identifier: id });
  else if (kind === 'bicycle') res = await callCheck(supabaseUrl, anonKey, 'verify-bikeindex', { identifier: id });

  if (kind !== 'other') {
    if (!res || res.status === 'error') return { status: 'error', message: res?.message, sources };
    for (const d of (res.details?.databases ?? [])) sources.push(String(d));
    if (res.status === 'stolen') {
      // Nov 30 2026: plain names only; outside data sources are never named to customers.
      const source =
        kind === 'firearm' ? 'police stolen-gun records'
        : kind === 'bicycle' ? 'a national stolen-bicycle registry'
        : 'police stolen-vehicle records';
      return { status: 'stolen', source, message: res.message, sources };
    }
  }
  return { status: 'unknown', sources };
}

// One-click "turn off this alert" link token: SHA-256 of the private watchlist secret and the
// watch id. The site's /stolen-alerts/off page checks it the same way.
async function alertToken(admin: any, watchId: string): Promise<string> {
  const { data: cfg } = await admin.from('app_config').select('value').eq('key', 'watchlist_cron_secret').maybeSingle();
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`alert-off:${cfg?.value ?? ''}:${watchId}`));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

async function runSweep(admin: any, supabaseUrl: string, anonKey: string) {
  const nowIso = new Date().toISOString();
  const since = new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(); // at most once per ~day
  const { data: watches, error } = await admin
    .from('user_watchlist')
    .select('id, user_id, item_type, identifier, description, watch_until, last_checked_at')
    .eq('alert_email', true)
    .is('alerted_at', null)
    .or(`watch_until.is.null,watch_until.gt.${nowIso}`)
    .or(`last_checked_at.is.null,last_checked_at.lt.${since}`)
    .order('last_checked_at', { ascending: true, nullsFirst: true })
    .limit(60);
  if (error) {
    console.error('[watch] select failed', error);
    return { checked: 0, stolen: 0, emailed: 0, errors: 1 };
  }

  let checked = 0, stolen = 0, emailed = 0, errors = 0;
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const queue = [...(watches ?? [])];
  const worker = async () => {
    while (queue.length) {
      const w = queue.shift()!;
      const out = await checkOne(admin, supabaseUrl, anonKey, w);
      checked++;
      if (out.status === 'error') errors++;
      const update: Record<string, unknown> = {
        last_checked_at: new Date().toISOString(),
        last_status: out.status,
        last_sources: out.sources,
      };

      if (out.status === 'stolen') {
        stolen++;
        const { data: profile } = await admin
          .from('profiles').select('email, full_name, email_notifications_enabled').eq('id', w.user_id).maybeSingle();
        // Nov 30 2026 (owner): stolen alerts are a subscription feature. Skip anyone whose
        // subscription has ended.
        const { data: subs } = await admin
          .from('subscriptions').select('plan').eq('user_id', w.user_id).eq('status', 'active');
        const subscribed = (subs ?? []).some((r: any) => !['single', 'complete', 'free', ''].includes(String(r.plan ?? '')));
        if (subscribed && profile?.email && profile.email_notifications_enabled !== false) {
          const idSafe = esc(String(w.identifier));
          const offLink = `https://safeorstolen.com/stolen-alerts/off?w=${encodeURIComponent(w.id)}&t=${await alertToken(admin, w.id)}`;
          const sent = await sendMail(admin, {
            kind: 'stolen-alert',
            resendFrom: 'SafeOrStolen <support@safeorstolen.com>',
            to: profile.email,
            replyTo: 'safeorstolenmail@gmail.com',
            subject: 'An item you saved was just reported stolen',
            headers: { 'List-Unsubscribe': `<${offLink}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #111;">
                <p>Hi ${esc((profile.full_name || '').split(' ')[0] || 'there')},</p>
                <p>Our morning re-check found a theft report for an item you asked us to keep an eye on.</p>
                <div style="background: #fff7ed; border: 1px solid #fed7aa; border-radius: 8px; padding: 16px; margin: 20px 0;">
                  <p style="margin: 0;"><strong>Number:</strong> ${idSafe}</p>
                  ${w.description ? `<p style="margin: 8px 0 0 0;"><strong>Your note:</strong> ${esc(String(w.description))}</p>` : ''}
                  <p style="margin: 8px 0 0 0;"><strong>Found in:</strong> ${esc(out.source || 'theft reports')}</p>
                </div>
                <p>If you haven't bought it yet, it's best to walk away. Please don't confront the seller. If you'd like, call your local police non-emergency line and give them this number.</p>
                <p style="margin-top: 24px;">
                  <a href="https://safeorstolen.com/verify?q=${encodeURIComponent(String(w.identifier))}"
                     style="background: #f97316; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                    See the full result
                  </a>
                </p>
                <hr style="margin: 30px 0; border: none; border-top: 1px solid #e5e5e5;">
                <p style="color: #737373; font-size: 12px;">
                  You're getting this because you turned on a stolen alert for this item on SafeOrStolen.
                  <br><a href="${offLink}" style="color: #737373;">Turn off this alert</a> · SafeOrStolen, Peoria, AZ
                </p>
              </div>`,
          });
          if (!sent.ok) {
            // Not marked as alerted, so tomorrow's re-check tries the email again.
            console.error('[watch] email not sent; will retry tomorrow');
          } else {
            emailed++;
            update.alerted_at = new Date().toISOString();
          }
        }
      }
      await admin.from('user_watchlist').update(update).eq('id', w.id);
    }
  };
  await Promise.all([worker(), worker(), worker()]);

  await admin.from('audit_logs').insert({
    action: 'WATCHLIST_DAILY_RECHECK',
    table_name: 'user_watchlist',
    new_values: { checked, stolen, emailed, errors, timestamp: new Date().toISOString() },
  });
  console.log(`[watch] sweep checked=${checked} stolen=${stolen} emailed=${emailed} errors=${errors}`);
  return { checked, stolen, emailed, errors };
}
