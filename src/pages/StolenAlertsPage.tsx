import { Link } from '@/lib/router-compat';
import { PageSEO } from '@/components/seo/PageSEO';
import { Button } from '@/components/ui/button';

/**
 * Nov 30 2026: stolen alerts, the feature page. Facts here must match the feature as built:
 * - Subscribers only ($10 monthly plan or the Business plan), see useStolenAlertsAccess.
 * - A saved item is re-checked every morning (pg_cron "watchlist-daily-recheck", 14:00 UTC)
 *   for 30 days (user_watchlist.watch_until default), in check-watchlist-matches mode=sweep.
 * - Every item is searched in SafeOrStolen theft reports; guns, bikes and vehicles by VIN are
 *   also searched in outside records. Plates are not promised here.
 * - One email per item, with a one-click "Turn off this alert" link (/stolen-alerts/off).
 */
const FAQS = [
  {
    question: 'What is a stolen alert?',
    answer:
      "A stolen alert keeps watching an item after you check it. SafeOrStolen re-checks the item's serial number, VIN or IMEI every morning for 30 days and emails you if it gets reported stolen during that time.",
  },
  {
    question: 'Who gets stolen alerts?',
    answer:
      'Stolen alerts come with the $10 monthly plan and the Business plan for shops. One-time $4.99 checks and the free first check show the result for that moment, and you can add stolen alerts anytime by moving to the monthly plan.',
  },
  {
    question: 'How do I turn on a stolen alert?',
    answer:
      'Run a check on the verify page, then tap "Alert me if this is reported stolen" under the result. You can also add an item by its number from the Stolen alerts section of your dashboard.',
  },
  {
    question: 'What does SafeOrStolen re-check each morning?',
    answer:
      "Every saved item is searched in SafeOrStolen's own theft reports. Guns are also searched in police stolen-gun records, bikes in a national stolen-bicycle registry, and vehicles by VIN in police stolen-vehicle records.",
  },
  {
    question: 'What happens if an item I saved is reported stolen?',
    answer:
      "You get one email that shows the number, the note you added and where the report was found, with a link to the full result. If you haven't paid yet, it's best to walk away and not confront the seller. You can give the number to your local police non-emergency line.",
  },
  {
    question: 'How do I turn a stolen alert off?',
    answer:
      'Every alert email has a "Turn off this alert" link that works in one click. You can also remove the item from the Stolen alerts section of your dashboard at any time.',
  },
  {
    question: 'Why are stolen alerts useful?',
    answer:
      "Many thefts are reported days after they happen, so an item can come back clear today and be reported tomorrow. Buyers holding a deposit, people who just picked something up, and pawn shops and resellers with items in their hold period all get a heads-up if a report comes in.",
  },
];

const STEPS: [string, string][] = [
  ['Check the item', 'Enter the serial number, VIN, IMEI or gun serial on the verify page and see the result in a few seconds.'],
  ['Turn on the alert', 'Tap "Alert me if this is reported stolen" under the result, or add the item from your dashboard.'],
  ['We keep watching', 'Every morning for 30 days, SafeOrStolen checks the item again.'],
  ['You hear right away', "If it's reported stolen, we email you with the details and a link to the full result."],
];

const WHO: [string, string][] = [
  ['Marketplace buyers', 'You put down a deposit or bought something from Facebook Marketplace, OfferUp or Craigslist and want to know if a theft report shows up later.'],
  ['Pawn shops and resellers', 'Save what you took in and get an email if a report comes in while the item is in your hold period.'],
  ['Gun buyers', 'Private sale guns are re-checked in police stolen-gun records every morning for 30 days.'],
  ['Bike and car buyers', 'Bikes are re-checked in a national stolen-bicycle registry and vehicles by VIN in police stolen-vehicle records.'],
];

export default function StolenAlertsPage() {
  const structuredData = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Stolen alerts from SafeOrStolen',
      url: 'https://safeorstolen.com/stolen-alerts',
      dateModified: '2026-11-30',
      description:
        'Stolen alerts re-check a saved item every morning for 30 days and email you if it is reported stolen. Included with the SafeOrStolen $10 monthly plan and the Business plan.',
      publisher: { '@type': 'Organization', name: 'SafeOrStolen', url: 'https://safeorstolen.com' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: 'How to get a stolen alert for an item',
      step: STEPS.map(([name, text], i) => ({ '@type': 'HowToStep', position: i + 1, name, text })),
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
        title="Stolen Alerts: Get Emailed if an Item Is Reported Stolen | SafeOrStolen"
        description="SafeOrStolen re-checks a saved serial number, VIN, IMEI or gun serial every morning for 30 days and emails you if it's reported stolen. Included with the $10 monthly plan."
        keywords="stolen item alert, get notified if item reported stolen, serial number stolen alert, stolen gun alert, stolen bike alert, vin stolen alert, stolen property watchlist, safeorstolen stolen alerts"
        canonical="/stolen-alerts"
        modifiedTime="2026-11-30"
        breadcrumbs={[{ name: 'Home', url: '/' }, { name: 'Pricing', url: '/pricing' }, { name: 'Stolen alerts', url: '/stolen-alerts' }]}
        structuredData={structuredData}
      />
      <div className="min-h-screen bg-background text-foreground pt-20">
        <section className="px-4 py-14 bg-gradient-to-b from-primary/5 to-background">
          <div className="max-w-3xl mx-auto">
            <p className="text-sm font-semibold text-primary mb-3">New on SafeOrStolen</p>
            <h1 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">Stolen Alerts</h1>
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              A check tells you what's on record today. A stolen alert keeps watching. Save an item and SafeOrStolen
              re-checks it every morning for 30 days, then emails you if it's reported stolen. Stolen alerts come with the
              $10 monthly plan and the Business plan.
            </p>
            <p className="text-sm text-muted-foreground mb-6">Updated November 30, 2026.</p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild><Link to="/verify">Check an item</Link></Button>
              <Button size="lg" variant="outline" asChild><Link to="/pricing">See plans</Link></Button>
            </div>
          </div>
        </section>

        <section className="px-4 py-12">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">How stolen alerts work</h2>
            <ol className="grid gap-4 sm:grid-cols-2">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="rounded-xl border border-border bg-card/60 p-4">
                  <p className="font-semibold mb-1">{i + 1}. {title}</p>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="px-4 py-12 bg-card/30">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Who it's for</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {WHO.map(([title, text]) => (
                <li key={title} className="rounded-xl border border-border bg-card/60 p-4">
                  <p className="font-semibold mb-1">{title}</p>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground mt-6">
              Shops can save every item they take in with the <Link to="/business-plan" className="text-primary underline">Business plan</Link>.
            </p>
          </div>
        </section>

        <section className="px-4 py-12">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Questions about stolen alerts</h2>
            <div className="space-y-6">
              {FAQS.map((f) => (
                <div key={f.question}>
                  <h3 className="font-semibold mb-2">{f.question}</h3>
                  <p className="text-muted-foreground leading-relaxed">{f.answer}</p>
                </div>
              ))}
            </div>
            <div className="mt-10 rounded-xl border border-border bg-card/60 p-6">
              <p className="font-semibold mb-2">Start with a check</p>
              <p className="text-sm text-muted-foreground mb-4">
                Your first check is free when you create an account. Turn on stolen alerts with the $10 monthly plan.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild><Link to="/verify">Check an item</Link></Button>
                <Button variant="outline" asChild><Link to="/pricing">See plans</Link></Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
