/**
 * Writes public/sitemap.xml from the ACTUAL route table.
 *
 * Runs via the predev/prebuild npm hooks. Never edit public/sitemap.xml by
 * hand — add the route to the router and it appears here automatically.
 * Private routes (see scripts/route-manifest.mjs) are excluded.
 *
 * Existing <lastmod>/<changefreq>/<priority> values are preserved per URL;
 * lastmod is never invented from the build date.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { publicRoutes, redirectPaths } from './route-manifest.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public/sitemap.xml');
const BASE_URL = 'https://safeorstolen.com';
const IMEI_VIDEO_PATH = '/watch/used-phone-imei-check';

// Keep this in sync with the watch page's VideoObject metadata.
const imeiVideoMarkup = [
  '    <video:video>',
  `      <video:thumbnail_loc>${BASE_URL}${IMEI_VIDEO_PATH}.png</video:thumbnail_loc>`,
  '      <video:title>How to check a used phone’s IMEI before you buy</video:title>',
  '      <video:description>Match the seller’s IMEI to the phone settings, then run a check before you pay.</video:description>',
  `      <video:content_loc>${BASE_URL}${IMEI_VIDEO_PATH}.mp4</video:content_loc>`,
  '      <video:duration>22</video:duration>',
  '    </video:video>',
];

function existingMeta() {
  const map = new Map();
  if (!fs.existsSync(OUT)) return map;
  const xml = fs.readFileSync(OUT, 'utf-8');
  for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const block = m[1];
    const loc = (block.match(/<loc>([^<]+)<\/loc>/) || [])[1];
    if (!loc) continue;
    const p = loc.trim().replace(BASE_URL, '') || '/';
    map.set(p.length > 1 ? p.replace(/\/$/, '') : '/', {
      lastmod: (block.match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1],
      changefreq: (block.match(/<changefreq>([^<]+)<\/changefreq>/) || [])[1],
      priority: (block.match(/<priority>([^<]+)<\/priority>/) || [])[1],
    });
  }
  return map;
}

function defaultsFor(p) {
  if (p === '/') return { changefreq: 'weekly', priority: '1.0' };
  if (p.startsWith('/blog')) return { changefreq: 'weekly', priority: '0.6' };
  return { changefreq: 'monthly', priority: '0.7' };
}

const prev = existingMeta();
const routes = publicRoutes();

// Published blog posts live in the Supabase blog_posts table, not in the route files, so they
// have to be added here or Google and AI search never get told about them. Posts whose slug is
// redirected (legacyRedirectMap.ts) are skipped. If the database can't be reached at build time,
// keep whatever /blog/ URLs the previous sitemap already listed.
const SUPABASE_URL = 'https://lxrdzbknktwlubbmlsqe.supabase.co';
const SUPABASE_ANON =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imx4cmR6Ymtua3R3bHViYm1sc3FlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDY0NzE3MjAsImV4cCI6MjA2MjA0NzcyMH0.0ic5cOvgvV-tRy-tLAgGfXNJSEOkZD6-RwbG_3Gq2uI';
const redirectSources = redirectPaths();
const isRedirected = (slug) =>
  redirectSources.has(`/blog/${slug}`) ||
  redirectSources.has(slug) ||
  redirectSources.has(slug.replace(/-\d+$/, ''));
const blogMeta = new Map();
try {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  const rows = [];
  for (let offset = 0; ; offset += 1000) {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/blog_posts?select=slug,updated_at,published_at&status=eq.published&order=slug.asc&limit=1000&offset=${offset}`,
      { headers: { apikey: SUPABASE_ANON, Authorization: `Bearer ${SUPABASE_ANON}` }, signal: ctrl.signal },
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const page = await res.json();
    rows.push(...page);
    if (page.length < 1000) break;
  }
  clearTimeout(timer);
  for (const row of rows) {
    if (!row.slug || isRedirected(row.slug)) continue;
    const day = String(row.updated_at || row.published_at || '').slice(0, 10);
    blogMeta.set(`/blog/${row.slug}`, day);
  }
} catch (err) {
  console.warn(`sitemap: could not load blog posts (${err.message}); keeping previous blog URLs`);
  for (const p of prev.keys()) if (p.startsWith('/blog/') && !routes.includes(p) && !isRedirected(p.slice('/blog/'.length))) blogMeta.set(p, prev.get(p)?.lastmod);
}
for (const [p, day] of blogMeta) {
  if (routes.includes(p)) continue;
  routes.push(p);
  if (day) prev.set(p, { ...(prev.get(p) || {}), lastmod: day });
}

const urls = routes.map((p) => {
  const meta = { ...defaultsFor(p), ...(prev.get(p) || {}) };
  const loc = `${BASE_URL}${p === '/' ? '/' : p}`;
  return [
    '  <url>',
    `    <loc>${loc}</loc>`,
    meta.lastmod ? `    <lastmod>${meta.lastmod}</lastmod>` : null,
    meta.changefreq ? `    <changefreq>${meta.changefreq}</changefreq>` : null,
    meta.priority ? `    <priority>${meta.priority}</priority>` : null,
    ...(p === `${IMEI_VIDEO_PATH}.html` ? imeiVideoMarkup : []),
    '  </url>',
  ]
    .filter(Boolean)
    .join('\n');
});

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<!-- GENERATED by scripts/generate-sitemap.mjs from src/core/routing/AppRoutes.tsx — do not edit by hand -->',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
  ...urls,
  '</urlset>',
  '',
].join('\n');

fs.writeFileSync(OUT, xml);
console.log(`sitemap.xml written (${routes.length} public URLs)`);
