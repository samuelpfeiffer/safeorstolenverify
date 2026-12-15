import React, { Suspense, useEffect, useState } from "react";
import '@/lib/heycatch';
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  redirect,
  Scripts,
  useLocation,
  useRouter,
} from "@tanstack/react-router";
import { resolveLegacyRedirect } from "@/utils/legacyRedirectMap";
import { lowerSitePath } from "@/utils/seo/canonicalUtils";
import type { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/sonner";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ThemeProvider } from "@/core/providers/ThemeProvider";
import { AuthProvider } from "@/lib/auth";
import { PWAProvider } from "@/core/providers/PWAProvider";
import TopNavigation from "@/components/TopNavigation";
import { SearchPricingNotice } from "@/components/SearchPricingNotice";
import { FREE_SEARCHES_PAUSED } from "@/lib/searchPricingPolicy";
import { SOSFooter } from "@/components/layout/SOSFooter";
import { MobileNavigation } from "@/mobile/components/MobileNavigation";
import { CriticalResourceLoader } from "@/components/optimized/CriticalResourceLoader";
import { GA4Provider } from "@/components/seo/GA4Provider";
import { MasterSEO } from "@/components/seo/MasterSEO";
import { SEODuplicateGuard } from "@/components/seo/SEODuplicateGuard";
import { AppDownloadBot } from "@/components/pwa/AppDownloadBot";
import { RedirectHandler } from "@/components/routing/RedirectHandler";
import { OffsiteLinkGuard } from "@/components/routing/OffsiteLinkGuard";
import ScrollRestoration from "@/components/ScrollRestoration";
import { AIFloatingChat } from "@/components/ai/AIFloatingChat";
import NotFound from "@/pages/NotFound";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import appCss from "../styles.css?url";
import interLatinWoff2 from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url";

// Lazy load SEO components - NOT needed for initial render/LCP
const GlobalAISEO = React.lazy(() => import("@/components/seo/GlobalAISEO").then((m) => ({ default: m.GlobalAISEO })));
const DomainAuthorityBooster = React.lazy(() => import("@/components/seo/DomainAuthorityBooster").then((m) => ({ default: m.DomainAuthorityBooster })));
const EEATSignals = React.lazy(() => import("@/components/seo/EEATSignals").then((m) => ({ default: m.EEATSignals })));
const AdvancedSchemaGenerator = React.lazy(() => import("@/components/seo/AdvancedSchemaGenerator").then((m) => ({ default: m.AdvancedSchemaGenerator })));
const TrafficBooster = React.lazy(() => import("@/components/traffic/TrafficBooster").then((m) => ({ default: m.TrafficBooster })));
const FloatingCTA = React.lazy(() => import("@/components/marketing/FloatingCTA").then((m) => ({ default: m.FloatingCTA })));

// ---- JSON-LD blocks ported from the pre-migration index.html ----

const webApplicationJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "SafeOrStolen",
  url: "https://safeorstolen.com",
  description:
    "Check whether a used phone, vehicle, plate, gun, bike or serial-numbered item has been reported stolen. Every check searches SafeOrStolen's own theft reports." +
    (FREE_SEARCHES_PAUSED ? " Searches require payment." : " Your first check is free when you sign up."),
  applicationCategory: "SecurityApplication",
  operatingSystem: "Web",
  offers: {
    "@type": "Offer",
    price: FREE_SEARCHES_PAUSED ? "4.99" : "0",
    priceCurrency: "USD",
    description: FREE_SEARCHES_PAUSED ? "$4.99 for 1 check or $10/month unlimited" : "1 free verification, then $4.99 for 1 check or $10/month unlimited",
  },
  creator: {
    "@type": "Organization",
    "@id": "https://safeorstolen.com/#organization",
    name: "SafeOrStolen",
    url: "https://safeorstolen.com",
    logo: "https://safeorstolen.com/sos-logo-square.png",
    sameAs: [
      "https://www.crunchbase.com/organization/safe-or-stolen",
      "https://biz.prlog.org/SafeOrStolen/",
      "https://www.youtube.com/@safeorstolen",
      "https://x.com/safeorstolen",
      "https://www.trustpilot.com/review/safeorstolen.com",
    ],
    foundingDate: "2017-07",
    email: "safeorstolenmail@gmail.com",
    address: { "@type": "PostalAddress", addressLocality: "Peoria", addressRegion: "AZ", addressCountry: "US" },
  },
});

const speakableJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "SafeOrStolen: Check If an Item Is Reported Stolen",
  speakable: { "@type": "SpeakableSpecification", cssSelector: ["h1", "h2", ".speakable-summary"] },
  url: "https://safeorstolen.com",
});

const organizationJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://safeorstolen.com/#organization",
  name: "SafeOrStolen",
  url: "https://safeorstolen.com",
  logo: "https://safeorstolen.com/sos-logo-square.png",
  sameAs: [
    "https://www.crunchbase.com/organization/safe-or-stolen",
    "https://biz.prlog.org/SafeOrStolen/",
    "https://www.youtube.com/@safeorstolen",
    "https://x.com/safeorstolen",
    "https://www.trustpilot.com/review/safeorstolen.com",
  ],
  founder: {
    "@type": "Person",
    name: "Samuel Pfeiffer",
    jobTitle: "Founder",
    url: "https://safeorstolen.com/our-story",
    sameAs: ["https://www.linkedin.com/in/samuel-pfeiffer-innovator"],
  },
  foundingDate: "2017-07",
  email: "safeorstolenmail@gmail.com",
  description:
    "SafeOrStolen, based in Peoria, Arizona, lets buyers and sellers of used goods check phones (IMEI), vehicles (VIN and license plate), firearms, bicycles and other serial-numbered items for theft reports in one place, save a dated record of each check, and use it on the web or as a free installable web app.",
  address: { "@type": "PostalAddress", addressLocality: "Peoria", addressRegion: "AZ", addressCountry: "US" },
  knowsAbout: [
    "IMEI verification",
    "VIN lookup",
    "stolen property verification",
    "serial number check",
    "secondhand marketplace fraud prevention",
    "SafeOrStolen's reports",
    "secondhand vehicle checks",
    "secondhand phone checks",
    "firearm serial checks",
    "stolen bicycle registry checks",
    "secondhand-item verification workflows",
  ],
});

const coreGraphJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://safeorstolen.com/#organization",
      name: "SafeOrStolen",
      url: "https://safeorstolen.com",
      logo: { "@type": "ImageObject", url: "https://safeorstolen.com/sos-logo-square.png", width: "600", height: "600" },
      description:
        "SafeOrStolen, based in Peoria, Arizona, lets buyers and sellers of used goods check phones (IMEI), vehicles (VIN and license plate), firearms, bicycles and other serial-numbered items for theft reports in one place, save a dated record of each check, and use it on the web or as a free installable web app.",
      slogan: "Verify Before You Buy",
      address: { "@type": "PostalAddress", addressLocality: "Peoria", addressRegion: "AZ", addressCountry: "US" },
      knowsAbout: [
        "stolen goods verification",
        "IMEI checking",
        "VIN lookup",
        "serial number verification",
        "bulk checks for pawn shops and dealers",
        "consumer protection",
      ],
      contactPoint: { "@type": "ContactPoint", email: "safeorstolenmail@gmail.com", contactType: "Customer Support" },
      founder: [
        { "@type": "Person", name: "Samuel Pfeiffer", jobTitle: "CEO" },
        { "@type": "Person", name: "Kelly McEvoy", jobTitle: "Co-Founder" },
      ],
      dateModified: "2026-09-24",
    },
    {
      "@type": "WebSite",
      "@id": "https://safeorstolen.com/#website",
      url: "https://safeorstolen.com",
      name: "SafeOrStolen — Stolen Item Verification",
      description:
        "Check used items for theft reports before you buy: SafeOrStolen's own theft reports on every check, plus item-specific records for guns, bikes and Arizona vehicles.",
      publisher: { "@id": "https://safeorstolen.com/#organization" },
      potentialAction: {
        "@type": "SearchAction",
        target: "https://safeorstolen.com/verify?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
      dateModified: "2026-09-24",
    },
    {
      "@type": "Service",
      "@id": "https://safeorstolen.com/#service",
      name: "Stolen Item Verification Service",
      description:
        "SafeOrStolen checks whether a used item has been reported stolen. Every check searches SafeOrStolen's own theft reports. Phone checks show the make and model from the IMEI, bike checks also search a national stolen-bicycle registry, gun checks also search more than 220,000 police theft and loss reports from 33 states and Washington, DC and live Ohio law-enforcement records, and Arizona VINs and plates are searched against Arizona, Alaska and Chicago police stolen-vehicle records.",
      provider: { "@id": "https://safeorstolen.com/#organization" },
      serviceType: "Stolen Item Verification",
      areaServed: { "@type": "Country", name: "United States" },
      audience: [
        { "@type": "Audience", audienceType: "Marketplace buyers" },
        { "@type": "Audience", audienceType: "Marketplace sellers" },
        { "@type": "Audience", audienceType: "Pawn shops" },
        { "@type": "Audience", audienceType: "Resale businesses" },
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Verification Plans",
        itemListElement: [
          ...(!FREE_SEARCHES_PAUSED ? [{ "@type": "Offer", name: "Free", price: "0", priceCurrency: "USD", description: "1 free verification, no credit card required" }] : []),
          { "@type": "Offer", name: "One verification check", price: "4.99", priceCurrency: "USD", description: "1 verification check, no subscription" },
          { "@type": "Offer", name: "Unlimited", price: "10.00", priceCurrency: "USD", description: "Unlimited verifications per month for supported item types" },
        ],
      },
      dateModified: "2026-09-24",
    },
    {
      "@type": "HowTo",
      name: "How to Verify If an Item Is Stolen Before Buying",
      description: "Steps to use SafeOrStolen to check whether a secondhand item has been reported stolen.",
      step: [
        { "@type": "HowToStep", position: 1, name: "Find the identifier", text: "Locate the IMEI number (phones — dial *#06#), VIN (vehicles — dashboard or door jamb), or serial number on the item." },
        { "@type": "HowToStep", position: 2, name: "Enter the number", text: "Open SafeOrStolen on the web or as the free installable web app, then type the identifier." },
        { "@type": "HowToStep", position: 3, name: "Review results", text: "Read the result (\"reported stolen\", \"possible match\", or \"no report found in the records searched\") and the list of sources searched, then complete the other checks in the relevant guide." },
      ],
      totalTime: "PT30S",
      dateModified: "2026-09-24",
    },
  ],
});

const softwareApplicationJsonLd = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": "https://safeorstolen.com/#safeorstolen-ai",
  name: "SafeOrStolen AI",
  alternateName: ["SafeOrStolen AI Chat", "SOS AI"],
  description:
    "Chat assistant that runs SafeOrStolen checks on IMEIs, VINs, plates and serial numbers and explains the results. Checks search SafeOrStolen's own theft reports, plus item-specific records for guns, bikes and Arizona vehicles.",
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Conversational AI Verification Assistant",
  operatingSystem: "Web",
  url: "https://safeorstolen.com/ai-chat",
  sameAs: "https://safeorstolen.com/verify",
  softwareVersion: "2026.04",
  isAccessibleForFree: false,
  creator: { "@id": "https://safeorstolen.com/#organization" },
  publisher: { "@id": "https://safeorstolen.com/#organization" },
  featureList: [
    "Multi-turn chat",
    "Recognizes IMEIs, VINs, plates and serial numbers typed into the chat",
    "Plain-language explanation of each result and its sources",
  ],
  potentialAction: { "@type": "CommunicateAction", name: "Chat with SafeOrStolen AI", target: "https://safeorstolen.com/ai-chat" },
  offers: { "@type": "AggregateOffer", priceCurrency: "USD", lowPrice: "4.99", highPrice: "10.00", offerCount: 2 },
  dateModified: "2026-09-24",
});

const hyrosScript =
  '(function(){var script = document.createElement(\'script\');script.type = \'text/javascript\';script.src = "https://217110.t.hyros.com/v1/lst/universal-script?ph=c0dbc2a4eac8930e76fefcabc0007c70b8ec7233b91944be8d161efd9421c38c&tag=!clicked&ref_url=" + encodeURI(document.URL);document.head.appendChild(script);})();';

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  beforeLoad: (({ location }) => {
    // Legacy URL preservation: serve real 301 redirects (SSR-aware) for every
    // path in the pre-migration redirect map.
    // Nov 29 2026: normalize first, so every variant gets ONE permanent hop to its final URL.
    // Uppercase paths (/CHECK-FIREARM) matched routes case-insensitively but skipped the redirect map,
    // serving retired pages as 200; a trailing slash got the router's default 307 before the map ran.
    // Record ids (/proof, /item, /shared, /go, /verified, /verification/shared) keep their case.
    const raw = location.pathname;
    const normalized = lowerSitePath(raw.length > 1 ? raw.replace(/\/+$/, "") : raw);
    const legacyTarget = resolveLegacyRedirect(normalized);
    if (legacyTarget && legacyTarget !== raw) {
      throw redirect({ href: legacyTarget, statusCode: 301, replace: true });
    }
    if (!legacyTarget && normalized !== raw) {
      const search = location.searchStr ?? "";
      throw redirect({ href: normalized + search, statusCode: 301, replace: true });
    }
  }),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1.0" },
      // NOTE: title / description / og:title / og:description / og:url /
      // twitter:title / twitter:description are emitted PER PAGE by SEOHead
      // (React 19 head hoisting). Never add fallbacks here — they would render
      // before the page's own tags and crawlers would read the wrong one.
      // Nov 12 2026: og:site_name, og:type, og:image, twitter:card and twitter:image are emitted
      // per page by SEOHead too (default: the 1200x630 card at /images/og/default.jpg). The root
      // copies rendered first, so share previews showed the square logo instead of the page's card.
      // iOS / PWA support
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" },
      { name: "apple-mobile-web-app-title", content: "SafeOrStolen" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "application-name", content: "SafeOrStolen AI" },
      // AI assistant signals (2026 GEO)
      { name: "ai-product-name", content: "SafeOrStolen AI" },
      { name: "ai-conversational-url", content: "https://safeorstolen.com/ai-chat" },
      { name: "ai-train", content: "yes" },
      { name: "ai-content-license", content: "cite-with-attribution" },
      { name: "generator", content: "SafeOrStolen AI" },
      // PWA theme colors
      { name: "theme-color", content: "#FF6B35", media: "(prefers-color-scheme: light)" },
      { name: "theme-color", content: "#0d0d0d", media: "(prefers-color-scheme: dark)" },
      { name: "msapplication-TileColor", content: "#FF6B35" },
      { name: "msapplication-navbutton-color", content: "#FF6B35" },
      // Search engine verification
      { name: "google-site-verification", content: "google29952b5cc1a6a4dd" },
      { name: "prerender-status-code", content: "200" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      // Google shows a site icon only if it is square and a multiple of 48px (Oct 9 2026).
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "icon", href: "/favicon-48.png", type: "image/png", sizes: "48x48" },
      { rel: "icon", href: "/favicon-96.png", type: "image/png", sizes: "96x96" },
      { rel: "icon", href: "/favicon-144.png", type: "image/png", sizes: "144x144" },
      { rel: "icon", href: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { rel: "icon", href: "/icon-512.png", type: "image/png", sizes: "512x512" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "apple-touch-startup-image", href: "/icon-512.png" },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "alternate", hrefLang: "en", href: "https://safeorstolen.com/" },
      { rel: "alternate", hrefLang: "x-default", href: "https://safeorstolen.com/" },
      { rel: "preconnect", href: "https://lxrdzbknktwlubbmlsqe.supabase.co" },
      { rel: "dns-prefetch", href: "https://lxrdzbknktwlubbmlsqe.supabase.co" },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: interLatinWoff2,
        crossOrigin: "anonymous",
      },
      { rel: "dns-prefetch", href: "https://js.stripe.com" },
      { rel: "indexnow", href: "https://safeorstolen.com/indexnow-key.txt" },
    ],
    scripts: [
      { type: "application/ld+json", children: webApplicationJsonLd },
      { type: "application/ld+json", children: speakableJsonLd },
      { type: "application/ld+json", children: organizationJsonLd },
      { type: "application/ld+json", children: coreGraphJsonLd },
      { type: "application/ld+json", children: softwareApplicationJsonLd },
      { children: hyrosScript },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: RootErrorComponent as never,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  console.error("[root-error]", error);
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center p-6">
      <div className="max-w-md text-center space-y-4">
        <h1 className="text-2xl font-bold">This page didn't load</h1>
        <p className="text-muted-foreground">Something went wrong while loading this page. You can try again or return to the homepage.</p>
        <div className="flex items-center justify-center gap-3">
          <button
            className="px-4 py-2 rounded-md bg-primary text-primary-foreground font-medium"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            Try again
          </button>
          <a href="/" className="px-4 py-2 rounded-md border border-border font-medium">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

/**
 * App shell ported from the pre-migration AppRoot.tsx.
 * The auth loading-screen gate was removed: with server rendering, pages
 * render immediately and auth-dependent UI updates when the session resolves.
 */
function AppShell() {
  const location = useLocation();
  const [showGrowthComponents, setShowGrowthComponents] = useState(false);
  const [showSEOComponents, setShowSEOComponents] = useState(false);

  // Delay loading SEO components - they don't affect LCP
  useEffect(() => {
    const seoTimer = setTimeout(() => setShowSEOComponents(true), 1500);
    return () => clearTimeout(seoTimer);
  }, []);

  // Delay growth/conversion components to improve CLS and mobile performance
  useEffect(() => {
    const timer = setTimeout(() => setShowGrowthComponents(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  // Hide footer on full-height chat experiences (the chat IS the page)
  const hideFooter = location.pathname === "/verify" || location.pathname === "/ai-verify";
  // Oct 22 2026: the chat app is full-screen like Claude (its own sidebar), so no site menu bar, bottom bar or extra chat bubble.
  const appShell = hideFooter;

  return (
    <GA4Provider>
      <PWAProvider>
        <MasterSEO />
        <SEODuplicateGuard />
        <RedirectHandler />
        <OffsiteLinkGuard />
        <ScrollRestoration />
        <CriticalResourceLoader />

        {showSEOComponents && (
          <Suspense fallback={null}>
            {location.pathname === "/" ? <GlobalAISEO /> : null}
            <DomainAuthorityBooster />
            <EEATSignals />
            <AdvancedSchemaGenerator />
          </Suspense>
        )}

        {showGrowthComponents && (
          <Suspense fallback={null}>
            <TrafficBooster />
          </Suspense>
        )}

        <div className="min-h-screen bg-background text-foreground flex flex-col">
          {!appShell && <TopNavigation />}
          <main className={appShell ? "flex-1" : "flex-1 pt-16"}>
            {!appShell && <SearchPricingNotice />}
            <Outlet />
          </main>
          {!hideFooter && <SOSFooter />}
        </div>
                       {!appShell && <MobileNavigation />}
        {!appShell && <AIFloatingChat />}

        {showGrowthComponents && (
          <Suspense fallback={null}>
            <FloatingCTA />
          </Suspense>
        )}

        <Toaster />
      </PWAProvider>
    </GA4Provider>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <ErrorBoundary>
      <HelmetProvider>
        <ThemeProvider>
          <QueryClientProvider client={queryClient}>
            <AuthProvider>
              <AppShell />
            </AuthProvider>
          </QueryClientProvider>
        </ThemeProvider>
      </HelmetProvider>
    </ErrorBoundary>
  );
}
