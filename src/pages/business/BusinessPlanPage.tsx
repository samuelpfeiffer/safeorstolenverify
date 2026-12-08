import { useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Link } from '@/lib/router-compat';
import { PageSEO } from '@/components/seo/PageSEO';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useUnifiedAuth } from '@/hooks/useUnifiedAuth';
import { getOrCreateFingerprint } from '@/hooks/useVerifyGate';
import { trackCheckout, trackFunnelStage } from '@/lib/funnelAnalytics';

/**
 * Nov 30 2026: the SafeOrStolen Business plan for pawn shops, gun dealers and resellers.
 * $49 a month per location. Everything listed here already works on the site; the only
 * business-only extra is a larger phone blacklist allowance (plan 'business' in
 * src/lib/verification/engine.server.ts).
 * Dec 8 2026 (owner said yes): stores pay online. create-checkout { plan: 'business', locations }
 * opens a Stripe subscription at $49 per location, and stripe-webhook grants plan 'business'.
 * The email form stays for shops that want setup help first.
 */
const PRICE = '$49';
const CONTACT = 'safeorstolenmail@gmail.com';

const INCLUDED: [string, string][] = [
  ['Unlimited checks', 'Serial numbers, gun serials, IMEIs, VINs and plates, for everyone at the counter.'],
  ['Bulk checks', 'Paste or upload up to 100 numbers at once, like the end of a day or a whole case.'],
  ['100 phone blacklist checks a month', 'Five times the $10 plan, for shops that take in a lot of phones.'],
  ['Stolen alerts', "Save an item you took in and we re-check it every morning for 30 days, and email you if it's reported stolen."],
  ['A dated record of every check', 'Download a spreadsheet with each item, the result, the sources searched and the exact time, and keep it with your tickets.'],
  ['Certificates on request', 'Give a buyer a verification certificate for any item you sell.'],
  ['Setup help from the founder', 'We set up your account with you and answer by email, usually the same day.'],
];

const FAQS = [
  {
    question: 'How much is SafeOrStolen for a pawn shop or dealer?',
    answer: `The Business plan is ${PRICE} a month for each store location. It covers unlimited checks for your staff, bulk checks of up to 100 items, 100 phone blacklist checks a month and a dated record of every check. There's no contract, and you can cancel anytime.`,
  },
  {
    question: 'What does the Business plan add over the $10 plan?',
    answer: 'More phone blacklist checks (100 a month instead of 20), hands-on setup for your store, and direct support from the founder. Checks, bulk checks and the dated record work the same on both plans, so a one-person shop with few phones can start on the $10 plan.',
  },
  {
    question: 'Can more than one person at the store use it?',
    answer: 'Yes. Everyone at that location can sign in to the store account and run checks. Every check lands in the same history, so the owner sees what was checked and when.',
  },
  {
    question: 'Does it work with our pawn software?',
    answer: 'Most shops copy or export the day\'s serial numbers from their pawn software into a CSV and upload it to the bulk check. Shops that want checks to run on their own can use the SafeOrStolen API with their account.',
  },
  {
    question: 'Do you share our checks with anyone?',
    answer: 'No. Your checks stay in your account. You still file the transaction reports your state or city requires; SafeOrStolen is a check you run before you pay, alongside that reporting.',
  },
  {
    question: 'How do we get started?',
    answer: `Pick how many locations you have and start the plan on this page. You pay through Stripe, and the plan is on your account as soon as the payment goes through. If you'd like us to set things up with you first, use the form further down or email ${CONTACT}, and we'll answer, usually the same day.`,
  },
];

function StartCheckout() {
  const { user } = useUnifiedAuth();
  const [locations, setLocations] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlight = useRef(false);
  const total = 49 * locations;

  const start = async () => {
    if (inFlight.current) return;
    if (!user) {
      window.location.href = `/auth?redirect=${encodeURIComponent('/business-plan#start')}`;
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setError(null);
    try {
      let fingerprint: string | null = null;
      try { fingerprint = getOrCreateFingerprint(); } catch { fingerprint = null; }
      const { data, error: err } = await supabase.functions.invoke('create-checkout', {
        body: { plan: 'business', locations, fingerprint },
      });
      if (err || typeof data?.url !== 'string' || !data.url.trim()) throw new Error("Checkout didn't open. Tap the button again.");
      trackCheckout('monthly');
      window.location.href = data.url;
    } catch (e) {
      trackFunnelStage('checkout_failed');
      setError(e instanceof Error ? e.message : "Checkout didn't open. Tap the button again.");
      inFlight.current = false;
      setBusy(false);
    }
  };

  return (
    <div className="rounded-xl border border-border bg-background p-5">
      <label className="text-sm font-medium" htmlFor="biz-locations">How many store locations?</label>
      <div className="mt-2 flex items-center gap-3">
        <input
          id="biz-locations"
          type="number"
          min={1}
          max={50}
          value={locations}
          onChange={(e) => {
            const n = Math.floor(Number(e.target.value));
            setLocations(Number.isFinite(n) ? Math.min(Math.max(n, 1), 50) : 1);
          }}
          className="w-24 rounded-lg border border-border bg-background px-3 py-2 text-sm"
        />
        <p className="text-sm text-muted-foreground">
          {locations} × {PRICE} = <span className="font-semibold text-foreground">${total} a month</span>
        </p>
      </div>
      <Button size="lg" className="mt-4 w-full sm:w-auto" onClick={start} disabled={busy}>
        {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />}
        {user ? `Start the Business plan, $${total} a month` : 'Sign in to start the Business plan'}
      </Button>
      <p className="mt-3 text-xs text-muted-foreground">
        You pay through Stripe. Sales tax is added at checkout where it applies. No contract, cancel anytime from your dashboard.
      </p>
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  );
}

function StartForm() {
  const [form, setForm] = useState({ store: '', name: '', email: '', phone: '', locations: '1', volume: '', software: '' });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const subject = `Business plan for ${form.store || 'my store'}`;
  const body = [
    `Store: ${form.store}`,
    `Name: ${form.name}`,
    `Email: ${form.email}`,
    `Phone: ${form.phone}`,
    `Locations: ${form.locations}`,
    `Items taken in per week: ${form.volume}`,
    `Pawn software: ${form.software}`,
  ].join('\n');
  const href = `mailto:${CONTACT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const field = 'w-full rounded-lg border border-border bg-background px-3 py-2 text-sm';
  return (
    <form
      className="grid gap-3 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        window.location.href = href;
      }}
    >
      <label className="text-sm">Store name<input required className={field} value={form.store} onChange={set('store')} /></label>
      <label className="text-sm">Your name<input required className={field} value={form.name} onChange={set('name')} /></label>
      <label className="text-sm">Email<input required type="email" className={field} value={form.email} onChange={set('email')} /></label>
      <label className="text-sm">Phone<input type="tel" className={field} value={form.phone} onChange={set('phone')} /></label>
      <label className="text-sm">Locations<input type="number" min={1} className={field} value={form.locations} onChange={set('locations')} /></label>
      <label className="text-sm">Items you take in a week<input className={field} value={form.volume} onChange={set('volume')} /></label>
      <label className="text-sm sm:col-span-2">Pawn software you use (optional)<input className={field} value={form.software} onChange={set('software')} /></label>
      <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg">Send it to SafeOrStolen</Button>
        <span className="text-xs text-muted-foreground">This opens an email to {CONTACT} with your answers filled in.</span>
      </div>
    </form>
  );
}

export default function BusinessPlanPage() {
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: 'SafeOrStolen Business plan',
      description: 'Stolen item checks for pawn shops, gun dealers and resellers: unlimited serial, gun, IMEI and VIN checks, bulk checks of 100 items, 100 phone blacklist checks a month and a dated record of every check.',
      brand: { '@type': 'Brand', name: 'SafeOrStolen' },
      url: 'https://safeorstolen.com/business-plan',
      offers: {
        '@type': 'Offer',
        price: '49.00',
        priceCurrency: 'USD',
        priceSpecification: { '@type': 'UnitPriceSpecification', price: '49.00', priceCurrency: 'USD', unitText: 'per location per month' },
        url: 'https://safeorstolen.com/business-plan',
        availability: 'https://schema.org/InStock',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
    },
  ];

  return (
    <>
      <PageSEO
        title="Business Plan for Pawn Shops and Dealers: $49 per Location | SafeOrStolen"
        description="Stolen item checks for pawn shops, gun dealers and resellers: unlimited serial, gun, IMEI and VIN checks, bulk checks of 100 items, 100 phone blacklist checks a month. $49 per location."
        keywords="stolen check service for pawn shops, pawn shop stolen property check cost, gun dealer serial number check service, bulk stolen serial number check, pawn shop imei blacklist check, safeorstolen business plan"
        canonical="/business-plan"
        modifiedTime="2026-12-08"
        breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'For businesses', url: '/for-businesses' }, { name: 'Business plan', url: '/business-plan' }]}
        structuredData={structuredData}
      />
      <div className="min-h-screen bg-background text-foreground pt-20">
        <section className="px-4 py-14 bg-gradient-to-b from-primary/5 to-background">
          <div className="max-w-3xl mx-auto">
            <p className="text-sm font-semibold text-primary mb-3">For pawn shops, gun dealers and resellers</p>
            <h1 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">SafeOrStolen Business Plan</h1>
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              Check every item before you pay for it. One plan covers your whole counter: unlimited serial, gun, IMEI and VIN
              checks, bulk checks of up to 100 items, 100 phone blacklist checks a month, and a dated record of every check
              to keep with your tickets.
            </p>
            <p className="text-3xl font-bold mb-1">{PRICE} <span className="text-base font-normal text-muted-foreground">a month per location</span></p>
            <p className="text-sm text-muted-foreground mb-6">No contract. Cancel anytime. Updated December 8, 2026.</p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild><a href="#start">Start the Business plan</a></Button>
              <Button size="lg" variant="outline" asChild><Link to="/bulk-check">See the bulk check</Link></Button>
            </div>
          </div>
        </section>

        <section className="px-4 py-12">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">What's included</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {INCLUDED.map(([title, text]) => (
                <li key={title} className="rounded-xl border border-border bg-card/60 p-4">
                  <p className="font-semibold mb-1">{title}</p>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground mt-6">
              Guns are searched against more than 220,000 police firearm theft and loss reports from 33 states and DC, plus live
              Ohio records, and flagged if the serial looks altered. Every item is also searched against SafeOrStolen's own
              theft reports. Read more about <Link to="/stolen-alerts" className="text-primary underline">stolen alerts</Link>. See how a shop uses it day to day on the <Link to="/for-pawn-shops" className="text-primary underline">pawn shop page</Link>.
            </p>
          </div>
        </section>

        <section id="start" className="px-4 py-12 bg-card/30">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-2">Start the Business plan</h2>
            <p className="text-muted-foreground mb-6">
              Choose your number of locations and pay online. Your store account has the Business plan as soon as the
              payment goes through.
            </p>
            <StartCheckout />
            <h3 className="text-lg font-semibold mt-10 mb-2">Want help setting up first?</h3>
            <p className="text-muted-foreground mb-6">
              Tell us a little about your shop and we'll set up your account with you, usually the same day.
            </p>
            <StartForm />
          </div>
        </section>

        <section className="px-4 py-12">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Questions shops ask</h2>
            <div className="space-y-6">
              {FAQS.map((f) => (
                <div key={f.question}>
                  <h3 className="font-semibold mb-2">{f.question}</h3>
                  <p className="text-muted-foreground leading-relaxed">{f.answer}</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-8">
              Just checking a few items yourself? The <Link to="/pricing" className="text-primary underline">regular plans</Link> start
              with a free check.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
