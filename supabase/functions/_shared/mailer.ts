/**
 * Nov 30 2026: one way to send SafeOrStolen email, with a fallback.
 *
 * 1. Resend, from an @safeorstolen.com address. Works once the domain's Resend records are added
 *    at the domain company and verified in Resend.
 * 2. If Resend is missing or refuses: the business mailbox info@safeorstolen.com, through Webador's
 *    mail server (any SMTP mailbox works the same way). Settings come from Supabase secrets:
 *      SMTP_USER      the mailbox address, e.g. info@safeorstolen.com
 *      SMTP_PASSWORD  that mailbox's password (pasted by the owner; never stored in code)
 *      SMTP_HOST      optional, default mail.webador.com
 *      SMTP_PORT      optional, default 587 (STARTTLS), which Webador lists and which answers from
 *                     Supabase (checked Nov 30 2026); 465 does not answer at mail.webador.com.
 *      SMTP_DAILY_CAP optional, default 300 emails per 24 hours
 *    This path is only used after a test send works and app_config 'smtp_enabled' is 'true',
 *    so pasting the password alone never changes what customers get.
 * 3. If neither works, the email is NOT sent, and that is logged (console + audit_logs
 *    EMAIL_NOT_SENT) so nothing is lost silently. Callers decide what to do (alerts retry next day).
 *
 * audit_logs rows never hold the recipient's address, only the kind of email.
 */
import { Resend } from "https://esm.sh/resend@2.0.0";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

export interface Mail {
  kind: string; // e.g. 'stolen-alert', 'signup-confirmation', 'mail-test'
  to: string;
  subject: string;
  html: string;
  text?: string;
  resendFrom: string; // e.g. 'SafeOrStolen <support@safeorstolen.com>'
  replyTo?: string;
  headers?: Record<string, string>;
}

export interface MailResult {
  ok: boolean;
  via?: "resend" | "smtp";
  errors: string[];
}

const msg = (e: unknown) => (e instanceof Error ? e.message : typeof e === "string" ? e : JSON.stringify(e));

export function smtpSettings() {
  const user = Deno.env.get("SMTP_USER") ?? "";
  const password = Deno.env.get("SMTP_PASSWORD") ?? "";
  return {
    user,
    password,
    host: Deno.env.get("SMTP_HOST") || "mail.webador.com",
    port: Number(Deno.env.get("SMTP_PORT") || 587),
    cap: Number(Deno.env.get("SMTP_DAILY_CAP") || 300),
    configured: Boolean(user && password),
  };
}

async function smtpEnabled(admin: any): Promise<boolean> {
  const { data } = await admin.from("app_config").select("value").eq("key", "smtp_enabled").maybeSingle();
  return String(data?.value ?? "").toLowerCase() === "true";
}

async function log(admin: any, action: string, values: Record<string, unknown>) {
  try {
    await admin.from("audit_logs").insert({
      action,
      table_name: "email",
      new_values: { ...values, timestamp: new Date().toISOString() },
    });
  } catch (e) {
    console.error("[mail] could not write audit log", msg(e));
  }
}

async function viaResend(m: Mail): Promise<string | null> {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) return "resend: no API key";
  try {
    const { error } = await new Resend(key).emails.send({
      from: m.resendFrom,
      to: [m.to],
      reply_to: m.replyTo,
      subject: m.subject,
      html: m.html,
      text: m.text,
      headers: m.headers,
    } as any);
    return error ? `resend: ${error.message ?? msg(error)}` : null;
  } catch (e) {
    return `resend: ${msg(e)}`;
  }
}

export async function viaSmtp(admin: any, m: Mail): Promise<string | null> {
  const cfg = smtpSettings();
  if (!cfg.configured) return "smtp: not set up";

  const since = new Date(Date.now() - 24 * 3600_000).toISOString();
  const { count } = await admin
    .from("audit_logs")
    .select("id", { count: "exact", head: true })
    .eq("action", "EMAIL_SENT_SMTP")
    .gte("created_at", since);
  if ((count ?? 0) >= cfg.cap) return `smtp: daily limit of ${cfg.cap} reached`;

  const client = new SMTPClient({
    connection: {
      hostname: cfg.host,
      port: cfg.port,
      tls: cfg.port === 465, // on 587 the connection is upgraded with STARTTLS
      auth: { username: cfg.user, password: cfg.password },
    },
  });
  try {
    await client.send({
      from: `SafeOrStolen <${cfg.user}>`,
      to: m.to,
      replyTo: m.replyTo ?? cfg.user,
      subject: m.subject,
      content: m.text ?? "auto",
      html: m.html,
      headers: m.headers,
    } as any);
    await log(admin, "EMAIL_SENT_SMTP", { kind: m.kind });
    return null;
  } catch (e) {
    return `smtp: ${msg(e)}`;
  } finally {
    try {
      await client.close();
    } catch {
      /* already closed */
    }
  }
}

/** Opens a connection to the mail server and reads its greeting, without signing in. */
export async function probeSmtp(portOverride?: number): Promise<{ host: string; port: number; greeting?: string; error?: string }> {
  const { host } = smtpSettings();
  const port = portOverride || smtpSettings().port;
  const timeout = <T>(p: Promise<T>, ms: number) =>
    Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error(`no answer within ${ms / 1000} seconds`)), ms))]);
  try {
    const conn = await timeout(port === 465 ? Deno.connectTls({ hostname: host, port }) : Deno.connect({ hostname: host, port }), 8000);
    const buf = new Uint8Array(512);
    try {
      const n = await timeout(conn.read(buf), 8000);
      return { host, port, greeting: n ? new TextDecoder().decode(buf.subarray(0, n)).trim().slice(0, 120) : undefined };
    } finally {
      try { conn.close(); } catch { /* ignore */ }
    }
  } catch (e) {
    return { host, port, error: msg(e) };
  }
}

export async function sendMail(admin: any, m: Mail): Promise<MailResult> {
  const errors: string[] = [];

  const r = await viaResend(m);
  if (!r) return { ok: true, via: "resend", errors };
  errors.push(r);

  if (await smtpEnabled(admin)) {
    const g = await viaSmtp(admin, m);
    if (!g) return { ok: true, via: "smtp", errors };
    errors.push(g);
  } else {
    errors.push("smtp: not switched on yet");
  }

  console.error(`[mail] ${m.kind} not sent: ${errors.join(" | ")}`);
  await log(admin, "EMAIL_NOT_SENT", { kind: m.kind, errors });
  return { ok: false, errors };
}
