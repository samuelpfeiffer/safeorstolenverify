import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { sendMail } from "../_shared/mailer.ts";

/**
 * Dec 8 2026 (replaces the earlier unscheduled version, which offered a discount code and claims that could not be checked):
 * sends the one abandoned-checkout reminder per expired Stripe checkout (Samuel
 * approved Dec 8). stripe-webhook queues rows in checkout_recoveries only when the buyer ticked
 * Stripe's promotional-email box. Runs hourly from pg_cron with the x-recovery-secret header.
 *
 * Rules:
 * - one email per checkout, and at most one per address every 30 days
 * - never to an address in email_opt_outs, or to someone who has paid since
 * - only while Stripe's recovery link still works; a row that can't be sent by then is skipped
 * - a row that fails to send (site email down) stays queued and is tried again next hour
 *
 * modes: "send" (default), "preview" (counts what would go out, sends nothing).
 */
const jsonHeaders = { "Content-Type": "application/json" };
const ADDRESS = "SafeOrStolen, 9093 W Gold Dust Ave, Peoria, AZ 85345";

export function recoveryEmail(url: string) {
  const subject = "You left your SafeOrStolen checkout open";
  const text = [
    "Hi,",
    "",
    "You started a checkout on SafeOrStolen but didn't finish it. It's saved, so you can pick up where you left off:",
    url,
    "",
    "If you're about to buy something used, check the serial number, IMEI or VIN before you pay. It only takes a few seconds.",
    "",
    "If something went wrong at checkout, just reply to this email and we'll help.",
    "",
    "SafeOrStolen",
    "",
    "--",
    ADDRESS,
    "You're getting this one email because you agreed to emails from SafeOrStolen at checkout. Reply \"stop\" and we won't email you again.",
  ].join("\n");
  const safeUrl = url.replace(/"/g, "%22").replace(/</g, "%3C").replace(/>/g, "%3E");
  const html = `<!DOCTYPE html><html><body style="margin:0;padding:24px;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#1f2937;font-size:16px;line-height:1.5">
<div style="max-width:560px;margin:0 auto">
<p>Hi,</p>
<p>You started a checkout on SafeOrStolen but didn't finish it. It's saved, so you can pick up where you left off.</p>
<p style="margin:24px 0"><a href="${safeUrl}" style="background:#dc2626;color:#ffffff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;display:inline-block">Finish your checkout</a></p>
<p>If you're about to buy something used, check the serial number, IMEI or VIN before you pay. It only takes a few seconds.</p>
<p>If something went wrong at checkout, just reply to this email and we'll help.</p>
<p>SafeOrStolen</p>
<p style="margin-top:32px;font-size:12px;color:#6b7280">${ADDRESS}<br>You're getting this one email because you agreed to emails from SafeOrStolen at checkout. Reply "stop" and we won't email you again.</p>
</div></body></html>`;
  return { subject, text, html };
}

async function run(admin: any, preview: boolean) {
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const summary = { queued: 0, sent: 0, skipped: 0, failed: 0, would_send: 0 };

  const { data: rows, error } = await admin
    .from("checkout_recoveries")
    .select("*")
    .is("sent_at", null)
    .is("skipped_reason", null)
    .is("converted_at", null)
    .order("created_at", { ascending: true })
    .limit(50);
  if (error) throw new Error(`could not read queue: ${error.message}`);
  summary.queued = rows?.length ?? 0;

  for (const row of rows ?? []) {
    const skip = async (reason: string) => {
      summary.skipped++;
      if (!preview) await admin.from("checkout_recoveries").update({ skipped_reason: reason }).eq("id", row.id);
    };

    // Stripe's link must still have at least a day left.
    const expires = row.recovery_expires_at ? Date.parse(row.recovery_expires_at) : Date.parse(row.created_at) + 30 * 86400_000;
    if (expires - now < 86400_000) { await skip("link_expired"); continue; }

    const { data: optOut } = await admin.from("email_opt_outs").select("email").eq("email", row.email).maybeSingle();
    if (optOut) { await skip("opted_out"); continue; }

    const { count: recent } = await admin
      .from("checkout_recoveries")
      .select("id", { count: "exact", head: true })
      .eq("email", row.email)
      .gte("sent_at", new Date(now - 30 * 86400_000).toISOString());
    if ((recent ?? 0) > 0) { await skip("emailed_recently"); continue; }

    if (row.user_id) {
      const { count: paid } = await admin
        .from("purchases")
        .select("id", { count: "exact", head: true })
        .eq("user_id", row.user_id)
        .eq("status", "completed")
        .gte("created_at", row.created_at);
      if ((paid ?? 0) > 0) { await skip("paid_since"); continue; }
    }

    if (preview) { summary.would_send++; continue; }

    const mail = recoveryEmail(row.recovery_url);
    const result = await sendMail(admin, {
      kind: "checkout-recovery",
      to: row.email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
      resendFrom: "SafeOrStolen <support@safeorstolen.com>",
      replyTo: "safeorstolenmail@gmail.com",
    });
    if (result.ok) {
      summary.sent++;
      await admin.from("checkout_recoveries").update({ sent_at: nowIso, attempts: (row.attempts ?? 0) + 1, last_error: null }).eq("id", row.id);
    } else {
      summary.failed++;
      await admin.from("checkout_recoveries")
        .update({ attempts: (row.attempts ?? 0) + 1, last_error: result.errors.join(" | ").slice(0, 500) })
        .eq("id", row.id);
    }
  }
  return summary;
}

serve(async (req) => {
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "POST only" }), { status: 405, headers: jsonHeaders });
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const admin = createClient(supabaseUrl, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: cfg } = await admin.from("app_config").select("value").eq("key", "checkout_recovery_cron_secret").maybeSingle();
    const given = req.headers.get("x-recovery-secret") ?? "";
    if (!cfg?.value || given !== cfg.value) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: jsonHeaders });
    }
    const body = await req.json().catch(() => ({}));
    const summary = await run(admin, body?.mode === "preview");
    console.log("[RECOVERY-SEND]", JSON.stringify(summary));
    return new Response(JSON.stringify({ success: true, ...summary }), { status: 200, headers: jsonHeaders });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("[RECOVERY-SEND] failed:", message);
    return new Response(JSON.stringify({ error: message }), { status: 500, headers: jsonHeaders });
  }
});
