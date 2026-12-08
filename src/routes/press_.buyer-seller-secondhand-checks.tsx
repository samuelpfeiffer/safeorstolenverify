import { createFileRoute } from '@tanstack/react-router';

const TITLE = 'SafeOrStolen Urges Buyers and Sellers to Check Secondhand Goods Before Money Changes Hands';
const DESCRIPTION = 'The Peoria-based service promotes a simple habit for private sales and a long-term goal of making stolen goods harder to resell worldwide.';
const CANONICAL = 'https://safeorstolen.com/press/buyer-seller-secondhand-checks';

export const Route = createFileRoute('/press_/buyer-seller-secondhand-checks')({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: 'description', content: DESCRIPTION },
      { property: 'og:title', content: TITLE },
      { property: 'og:description', content: DESCRIPTION },
      { property: 'og:type', content: 'article' },
      { property: 'og:url', content: CANONICAL },
      { name: 'twitter:card', content: 'summary' },
    ],
    links: [{ rel: 'canonical', href: CANONICAL }],
  }),
  component: BuyerSellerSecondhandChecksRelease,
});

function BuyerSellerSecondhandChecksRelease() {
  return (
    <main className="min-h-screen bg-background px-4 pb-16 pt-28 text-foreground md:pb-24 md:pt-32">
      <article className="mx-auto max-w-3xl">
        <header className="mb-10 space-y-6">
          <h1 className="text-3xl font-bold leading-tight md:text-4xl">
            {TITLE}
          </h1>
          <p className="text-lg leading-relaxed">
            <strong>{DESCRIPTION}</strong>
          </p>
        </header>

        <div className="space-y-6 text-base leading-relaxed md:text-lg">
          <p>
            PEORIA, Ariz. — SafeOrStolen is calling on buyers and sellers to make checking an item’s serial number a routine part of secondhand transactions. Buyers can check an item against available theft reports before paying. Sellers can check before listing, show purchase records when available, and share the identifier privately with a prospective buyer so the buyer can run a check independently.
          </p>
          <p>
            The process starts with the identifier on the item itself. A phone may have an IMEI, a vehicle has a VIN, and tools, bicycles and game consoles often have serial numbers. Buyers can compare that identifier with the listing and any paperwork before entering it at SafeOrStolen.com. Sellers can keep a record of the sale and identify any mismatch before handing the item over.
          </p>
          <p>
            A result showing no matching report means the records searched did not contain a match at the time of the check. Coverage varies by item and location. A check cannot establish ownership. If a result flags a potential match, pause the transaction and contact the relevant local authority for guidance.
          </p>
          <p>
            SafeOrStolen’s long-term goal is to help reduce theft worldwide by making stolen goods harder to resell. The company is encouraging a habit that can benefit both sides of a sale, even where theft-record coverage is limited. A buyer can ask for evidence before paying, and a legitimate seller can share it before the deal.
          </p>
        </div>

        <section className="mt-10 space-y-6 text-base leading-relaxed md:text-lg" aria-labelledby="about-safeorstolen">
          <h2 id="about-safeorstolen" className="text-2xl font-bold">About SafeOrStolen</h2>
          <p>
            SafeOrStolen helps people check used goods against available theft reports and gives buyers and sellers resources for documenting private sales. The service is based in Peoria, Arizona.
          </p>
          <p className="break-words">
            <strong>Website</strong>{' '}
            <a href="https://safeorstolen.com/" className="text-primary underline underline-offset-4">SafeOrStolen.com</a>
            <br />
            <strong>Media contact</strong>{' '}
            <a href="https://safeorstolen.com/press" className="text-primary underline underline-offset-4">SafeOrStolen Press</a>
            {' · safeorstolenmail@gmail.com'}
          </p>
        </section>
      </article>
    </main>
  );
}