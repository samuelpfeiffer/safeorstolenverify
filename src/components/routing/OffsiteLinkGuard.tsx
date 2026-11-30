import { useEffect } from "react";
/**
 * OWNER RULE (Sept 30 2026, repeated Nov 30 2026): never send customers to another website.
 * "Make sure there's no links that direct people off of the site. Make sure all the customers stay on the site."
 * Any link to an outside site becomes plain text, on every page, including content added later.
 * Allowed: our own site, Stripe checkout, and share buttons that post a SafeOrStolen link somewhere.
 * Our social and press profile links and the public police search links are no longer clickable.
 * Admin pages are left alone. Page HTML is unchanged, so search engines still see the same pages.
 */
const ALLOWED_HOSTS = ["safeorstolen.com", "stripe.com"];

/** Share buttons send a SafeOrStolen link out, so the people who tap it come back to us. */
const SHARE_INTENTS: RegExp[] = [
  /^(www\.)?(twitter|x)\.com\/intent\//i,
  /^(www\.|m\.)?facebook\.com\/(sharer|dialog\/share)/i,
  /^(www\.)?linkedin\.com\/(sharing|shareArticle)/i,
  /^(www\.)?reddit\.com\/(r\/[^/]+\/)?submit/i,
  /^(wa\.me|api\.whatsapp\.com\/send|(www\.)?whatsapp\.com\/send)/i,
  /^(www\.)?pinterest\.com\/pin\/create/i,
  /^t\.me\/share/i,
  /^(www\.)?threads\.net\/intent\//i,
];

function isAllowedUrl(u: URL): boolean {
  const h = u.host.replace(/^www\./, "").toLowerCase();
  if (h === window.location.host.replace(/^www\./, "")) return true;
  if (ALLOWED_HOSTS.some((d) => h === d || h.endsWith("." + d))) return true;
  const hostPath = u.host + u.pathname;
  return SHARE_INTENTS.some((re) => re.test(hostPath));
}

function neutralize(root: ParentNode | null) {
  if (!root || window.location.pathname.startsWith("/admin")) return;
  const links = (root as Element).tagName === "A" ? [root as HTMLAnchorElement] : Array.from(root.querySelectorAll?.("a[href]") ?? []);
  for (const a of links as HTMLAnchorElement[]) {
    const raw = a.getAttribute("href") || "";
    if (!/^https?:\/\//i.test(raw)) continue;
    try {
      if (isAllowedUrl(new URL(raw))) continue;
    } catch {
      continue;
    }
    a.removeAttribute("href");
    a.removeAttribute("target");
    a.setAttribute("data-offsite", "removed");
    a.style.cursor = "text";
    a.style.textDecoration = "none";
    a.style.color = "inherit";
    a.style.pointerEvents = "none";
    a.querySelectorAll("svg.lucide-external-link").forEach((s) => s.remove());
  }
}

export function OffsiteLinkGuard() {
  useEffect(() => {
    neutralize(document);
    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === "attributes") neutralize(m.target as Element);
        m.addedNodes.forEach((n) => { if (n.nodeType === 1) neutralize(n as Element); });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });

    // Also block scripted pop-outs to outside sites (except allowed + share buttons on allowed hosts).
    const origOpen = window.open;
    window.open = function (url?: string | URL, ...rest: any[]) {
      try {
        if (url && !window.location.pathname.startsWith("/admin")) {
          const u = new URL(String(url), window.location.href);
          if (/^https?:$/.test(u.protocol) && !isAllowedUrl(u)) return null;
        }
      } catch { /* fall through */ }
      return origOpen.call(window, url as any, ...rest);
    } as typeof window.open;

    return () => { mo.disconnect(); window.open = origOpen; };
  }, []);
  return null;
}
