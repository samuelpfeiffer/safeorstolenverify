import { Link } from '@/lib/router-compat';
import { PageSEO } from '@/components/seo/PageSEO';
import { InlineSerialCheck } from '@/components/seo/InlineSerialCheck';
import { CA_DOJ_AS_OF, CA_DOJ_RELEASED } from '@/data/californiaGunReports';
import { CA_COUNTY_GUN_REPORTS, CA_COUNTY_MIN_FOR_PAGE } from '@/data/californiaCountyGunReports';

// Nov 30 2026: index of all 58 California counties from the California DOJ lost and stolen gun workbook
// (PRA 26-2397), with a free CSV for reporters and researchers and a way to ask for a custom report.

const fmt = (n: number) => n.toLocaleString('en-US');
const UPDATED = '2026-11-30';
const CSV_PATH = '/data/california-stolen-guns-by-county-2014-2026.csv';
const REPORT_EMAIL = 'safeorstolenmail@gmail.com';

const counted = CA_COUNTY_GUN_REPORTS.reduce((s, c) => s + c.total, 0);
const top = CA_COUNTY_GUN_REPORTS[0];
const withPages = CA_COUNTY_GUN_REPORTS.filter((c) => c.hasPage).length;
const last2025 = (c: (typeof CA_COUNTY_GUN_REPORTS)[number]) => {
  const row = c.byYear.find(([y]) => y === 2025);
  return row ? row[1] + row[2] : 0;
};

const reportMailto =
  `mailto:${REPORT_EMAIL}?subject=${encodeURIComponent('Custom stolen gun data report')}` +
  `&body=${encodeURIComponent('Hi Samuel,\n\nI would like a custom report.\n\nWho it is for (newsroom, insurer, law firm, research group):\nArea (state, county, city or agency):\nYears:\nWhat I want broken out (brand, type, year, agency):\nWhen I need it by:\n\nThanks,\n')}`;

const FAQS: { q: string; a: string }[] = [
  {
    q: 'Which California county has the most stolen guns?',
    a: `${top.name} County, with ${fmt(top.total)} lost and stolen gun reports from January 2014 to October 5, 2026. ${CA_COUNTY_GUN_REPORTS[1].name} (${fmt(CA_COUNTY_GUN_REPORTS[1].total)}) and ${CA_COUNTY_GUN_REPORTS[2].name} (${fmt(CA_COUNTY_GUN_REPORTS[2].total)}) come next.`,
  },
  {
    q: 'Can I download the California county numbers?',
    a: `Yes. The spreadsheet on this page lists stolen, lost and total reports for every California county and every year from 2014 to October 2026. It's free to use with a link back to safeorstolen.com/california-stolen-gun-statistics/counties.`,
  },
  {
    q: 'Can SafeOrStolen make a custom report for my story, study or insurance file?',
    a: `Yes. SafeOrStolen puts together custom reports by state, county, city, police agency, gun brand, gun type and year from the police records it holds, including more than 151,000 California entries. Custom reports start at $199. Email ${REPORT_EMAIL} with what you need.`,
  },
  {
    q: 'Where does this data come from?',
    a: `The California Department of Justice's Bureau of Firearms sent SafeOrStolen every lost and stolen gun entry in the state's Automated Firearms System from January 1, 2014 to October 5, 2026 (Public Records Act request 26-2397). Counties are where the reporting police agency is based. A few federal agencies in the file have no county and aren't listed here.`,
  },
];

export default function CaliforniaCountiesGunIndexPage() {
  const path = '/california-stolen-gun-statistics/counties';
  const url = `https://safeorstolen.com${path}`;
  const title = 'Stolen Guns by California County (2014 to 2026)';

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: 'California lost and stolen gun reports by county and year, 2014 to 2026',
      description: `${fmt(counted)} lost and stolen firearm entries in the California Department of Justice Automated Firearms System, January 1, 2014 to October 5, 2026, counted by county and year.`,
      url,
      creator: { '@type': 'Organization', name: 'SafeOrStolen', url: 'https://safeorstolen.com' },
      isBasedOn: {
        '@type': 'Dataset',
        name: 'Automated Firearms System lost and stolen entries (Public Records Act request 26-2397)',
        publisher: { '@type': 'GovernmentOrganization', name: 'California Department of Justice, Bureau of Firearms' },
        datePublished: CA_DOJ_RELEASED,
      },
      distribution: { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `https://safeorstolen.com${CSV_PATH}` },
      dateModified: UPDATED,
      spatialCoverage: { '@type': 'Place', name: 'California, United States' },
      temporalCoverage: `2014-01-01/${CA_DOJ_AS_OF}`,
      variableMeasured: ['Stolen gun reports by county and year', 'Lost gun reports by county and year'],
      isAccessibleForFree: true,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://safeorstolen.com' },
        { '@type': 'ListItem', position: 2, name: 'California Stolen Gun Statistics', item: 'https://safeorstolen.com/california-stolen-gun-statistics' },
        { '@type': 'ListItem', position: 3, name: 'Counties', item: url },
      ],
    },
  ];

  return (
    <>
      <PageSEO
        title={`${title} | SafeOrStolen`}
        description={`Lost and stolen gun reports for all 58 California counties, 2014 to October 2026, from California DOJ records. Free county pages, a free spreadsheet and custom reports.`}
        canonical={path}
        structuredData={schema}
        modifiedTime={UPDATED}
        speakableSelectors={['#counties-summary']}
      />
      <div className="min-h-screen bg-background text-foreground">
        <section className="px-4 pt-24 pb-12 bg-gradient-to-b from-muted to-background">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-3">California DOJ data</p>
            <h1 className="text-3xl md:text-5xl font-black mb-4 leading-tight">Stolen Guns by California County</h1>
            <p id="counties-summary" className="text-lg text-muted-foreground max-w-3xl mx-auto mb-8">
              {top.name} County has the most lost and stolen gun reports in California: {fmt(top.total)} from January 1,
              2014 to October 5, 2026. Here is every county's count, from the state's own records, with a free page for
              the {withPages} counties with {CA_COUNTY_MIN_FOR_PAGE} or more reports.
            </p>
            <InlineSerialCheck type="firearm" placeholder="Enter a gun's serial number" />
            <p className="text-sm text-muted-foreground mt-3">1 free check when you sign up · No credit card · Updated {UPDATED}</p>
          </div>
        </section>

        <article className="px-4 pb-16">
          <div className="max-w-4xl mx-auto space-y-14">
            <section>
              <h2 className="text-2xl md:text-3xl font-bold mb-2">How many guns are reported stolen or lost in each California county?</h2>
              <p className="text-muted-foreground mb-6">Sorted by total reports, January 2014 to October 5, 2026.</p>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted/60">
                    <tr>
                      <th className="px-4 py-3 font-semibold">County</th>
                      <th className="px-4 py-3 font-semibold text-right">Total</th>
                      <th className="px-4 py-3 font-semibold text-right">Stolen</th>
                      <th className="px-4 py-3 font-semibold text-right">Lost</th>
                      <th className="px-4 py-3 font-semibold text-right">In 2025</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CA_COUNTY_GUN_REPORTS.map((c) => (
                      <tr key={c.slug} className="border-t border-border">
                        <td className="px-4 py-2 font-medium">
                          {c.hasPage ? (
                            <Link to={`/california-stolen-gun-statistics/${c.slug}`} className="text-primary hover:underline">
                              {c.name} County
                            </Link>
                          ) : (
                            `${c.name} County`
                          )}
                        </td>
                        <td className="px-4 py-2 text-right tabular-nums">{fmt(c.total)}</td>
                        <td className="px-4 py-2 text-right tabular-nums">{fmt(c.stolen)}</td>
                        <td className="px-4 py-2 text-right tabular-nums">{fmt(c.lost)}</td>
                        <td className="px-4 py-2 text-right tabular-nums text-muted-foreground">{fmt(last2025(c))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-2xl border border-primary/30 bg-primary/5 p-6">
              <h2 className="text-2xl font-bold mb-3">Get the data</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  <strong className="text-foreground">Free spreadsheet.</strong> Every county, every year, stolen and lost:{' '}
                  <a href={CSV_PATH} className="text-primary hover:underline" download>California stolen and lost guns by county (CSV)</a>.
                  Use it in your story or study with a link back to this page.
                </p>
                <p>
                  <strong className="text-foreground">Custom reports from $199.</strong> Newsrooms, insurers, law firms and
                  researchers can ask for a report built around their question: a city, a police agency, a gun brand, a type of
                  gun or a stretch of years, from the more than 151,000 California records and the other state records
                  SafeOrStolen holds.
                </p>
                <a
                  href={reportMailto}
                  className="inline-flex items-center rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground hover:opacity-90"
                >
                  Ask for a custom report
                </a>
              </div>
            </section>

            <section>
              <h2 className="text-2xl md:text-3xl font-bold mb-6">Frequently asked questions</h2>
              <div className="space-y-4">
                {FAQS.map((f) => (
                  <div key={f.q} className="rounded-2xl border border-border bg-card p-5">
                    <h3 className="font-bold mb-2">{f.q}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-border bg-card/50 p-6">
              <h2 className="text-xl font-bold mb-3">Buying a used gun in California?</h2>
              <p className="text-muted-foreground mb-4">Run the serial number before you meet the seller. The first check is free.</p>
              <div className="flex flex-wrap gap-3 text-sm">
                <Link to="/california-stolen-gun-statistics" className="text-primary hover:underline">California stolen gun statistics</Link>
                <Link to="/gun-serial-number-lookup/california" className="text-primary hover:underline">California gun serial number lookup</Link>
                <Link to="/firearms-check" className="text-primary hover:underline">Free gun serial number lookup</Link>
                <Link to="/stolen-gun-statistics" className="text-primary hover:underline">Stolen gun statistics for every state</Link>
              </div>
            </section>
          </div>
        </article>
      </div>
    </>
  );
}
