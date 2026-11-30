/**
 * One-click "Turn off this alert" link from a stolen-alert email (Nov 30 2026).
 * GET shows a short page with a button (mail scanners that open links can't turn alerts off);
 * the button, and mail apps using the one-click List-Unsubscribe header, POST to turn it off. The token is the first 32 hex characters of
 * SHA-256("alert-off:<watchlist secret>:<watch id>"), made by check-watchlist-matches.
 */
import { createFileRoute } from '@tanstack/react-router';

async function turnOff(url: URL): Promise<boolean> {
  const watchId = url.searchParams.get('w') ?? '';
  const token = url.searchParams.get('t') ?? '';
  if (!/^[0-9a-f-]{36}$/i.test(watchId) || !/^[0-9a-f]{32}$/i.test(token)) return false;
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data: cfg } = await (supabaseAdmin as any)
    .from('app_config').select('value').eq('key', 'watchlist_cron_secret').maybeSingle();
  if (!cfg?.value) return false;
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`alert-off:${cfg.value}:${watchId}`));
  const expected = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
  if (expected !== token.toLowerCase()) return false;
  const { error } = await (supabaseAdmin as any).from('user_watchlist').update({ alert_email: false }).eq('id', watchId);
  return !error;
}

function page(state: 'ask' | 'done' | 'bad', action = ''): Response {
  const title = state === 'done' ? 'Stolen alert turned off' : state === 'ask' ? 'Turn off this stolen alert?' : 'This link has expired';
  const body =
    state === 'done' ? "We won't email you about this item again. You can turn alerts back on any time from your dashboard."
    : state === 'ask' ? "We'll stop re-checking this item and won't email you about it again."
    : 'Sign in to your dashboard to manage your stolen alerts.';
  const esc = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const cta = state === 'ask'
    ? `<form method="post" action="${esc(action)}"><button type="submit">Turn off this alert</button></form>`
    : '<a href="/dashboard">Go to my dashboard</a>';
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | SafeOrStolen</title>
<style>body{font-family:system-ui,Arial,sans-serif;background:#0b0f17;color:#e5e7eb;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;padding:16px}main{max-width:420px;text-align:center}a,button{display:inline-block;margin-top:20px;background:#f97316;color:#fff;padding:12px 20px;border:0;border-radius:8px;text-decoration:none;font-weight:600;font-size:16px;cursor:pointer}p{color:#9ca3af;line-height:1.5}</style></head>
<body><main><h1>${title}</h1><p>${body}</p>${cta}</main></body></html>`;
  return new Response(html, { status: state === 'bad' ? 400 : 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store' } });
}

export const Route = createFileRoute('/stolen-alerts/off')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        return page('ask', `${url.pathname}${url.search}`);
      },
      POST: async ({ request }) => page((await turnOff(new URL(request.url)).catch(() => false)) ? 'done' : 'bad'),
    },
  },
});
