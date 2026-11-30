import { Link } from '@/lib/router-compat';
import { PageSEO } from '@/components/seo/PageSEO';
import { InlineSerialCheck } from '@/components/seo/InlineSerialCheck';
import { GUN_NATIONAL, gunStateBySlug } from '@/data/gunTheftStats';
import {
  CA_DOJ_AS_OF, CA_DOJ_RELEASED, CA_DOJ_TOTALS, CA_DOJ_BY_YEAR, CA_DOJ_TYPES, CA_DOJ_TOP_MAKES,
  CA_DOJ_TOP_CALIBERS, CA_DOJ_TOP_COUNTIES, CA_DOJ_TOP_AGENCIES, CA_DOJ_TOP_MODEL,
} from '@/data/californiaGunReports';

// Nov 30 2026: new page built from the California DOJ lost and stolen gun workbook (PRA 26-2397).
// Every number comes from src/data/californiaGunReports.ts. Additive page: no existing page changed.

const fmt = (n: number) => n.toLocaleString('en-US');
const pct = (n: number, d: number) => `${Math.round((n / d) * 100)}%`;
const T = CA_DOJ_TOTALS;
const CA_OLD = gunStateBySlug('california');
const UPDATED = '2026-11-30';

const year2025 = CA_DOJ_BY_YEAR.find(([y]) => y === 2025)!;
const peak = CA_DOJ_BY_YEAR.reduce((a, b) => (b[1] > a[1] ? b : a));
const firstYear = CA_DOJ_BY_YEAR[0];
const perDay = Math.round(T.total / 4661); // Jan 1 2014 to Oct 5 2026 is 4,661 days
const handguns = CA_DOJ_TYPES[0][1];
const swGlock = CA_DOJ_TOP_MAKES[0][1] + CA_DOJ_TOP_MAKES[1][1];
const la = CA_DOJ_TOP_COUNTIES[0];

const FAQS: { q: string; a: string }[] = [
  {
    q: 'How many guns are stolen in California each year?',
    a: `In 2025, the most recent full year, California police reported ${fmt(year2025[1])} guns stolen and ${fmt(year2025[2])} lost, ${fmt(year2025[1] + year2025[2])} in all. From January 2014 to October 2026 the state logged ${fmt(T.total)} stolen or lost guns, about ${perDay} a day. These are guns police entered into the state's firearm records, so a theft nobody reported isn't counted.`,
  },
  {
    q: 'What is the most stolen gun brand in California?',
    a: `${CA_DOJ_TOP_MAKES[0][0]}, with ${fmt(CA_DOJ_TOP_MAKES[0][1])} reports from 2014 to October 2026. ${CA_DOJ_TOP_MAKES[1][0]} is close behind at ${fmt(CA_DOJ_TOP_MAKES[1][1])}, then ${CA_DOJ_TOP_MAKES[2][0]} at ${fmt(CA_DOJ_TOP_MAKES[2][1])}. The ${CA_DOJ_TOP_MODEL.name} is the single most reported model, with at least ${fmt(CA_DOJ_TOP_MODEL.count)} reports.`,
  },
  {
    q: 'Which California county has the most stolen guns?',
    a: `${la[0]} County. Police agencies there filed ${fmt(la[1])} reports, about one in every five in the state. ${CA_DOJ_TOP_COUNTIES[1][0]} (${fmt(CA_DOJ_TOP_COUNTIES[1][1])}) and ${CA_DOJ_TOP_COUNTIES[2][0]} (${fmt(CA_DOJ_TOP_COUNTIES[2][1])}) come next. The county is the one where the reporting police agency is based.`,
  },
  {
    q: 'Are more guns being stolen in California now?',
    a: `Fewer guns are being reported stolen. Stolen-gun reports peaked at ${fmt(peak[1])} in ${peak[0]} and fell to ${fmt(year2025[1])} in 2025. Reports of lost guns went the other way, from ${fmt(firstYear[2])} in ${firstYear[0]} to ${fmt(year2025[2])} in 2025.`,
  },
  {
    q: 'Can I look up a California gun by its serial number?',
    a: `Yes. Type the serial number into the free check on this page. SafeOrStolen's gun check searches ${fmt(GUN_NATIONAL.total)} police reports of stolen and lost guns${CA_OLD ? `, including ${fmt(CA_OLD.total)} from California` : ''}, plus live Ohio law-enforcement records and SafeOrStolen's own theft reports. Your first check is free.`,
  },
  {
    q: 'Where do these California numbers come from?',
    a: `The California Department of Justice. Its Bureau of Firearms sent SafeOrStolen every lost and stolen gun entry in the state's Automated Firearms System from January 1, 2014 to October 5, 2026, in answer to a Public Records Act request (DOJ No. 26-2397). The state kept serial numbers and owner details private. SafeOrStolen counted the entries on November 30, 2026.`,
  },
];

function Bars({ rows, max, label }: { rows: [string | number, number][]; max: number; label: string }) {
  return (
    <div className="space-y-2" role="table" aria-label={label}>
      {rows.map(([name, n]) => (
        <div key={String(name)} className="grid grid-cols-[9.5rem_1fr_4.5rem] sm:grid-cols-[16rem_1fr_5rem] items-center gap-3 text-sm" role="row">
          <span className="truncate font-medium" role="cell" title={String(name)}>{name}</span>
          <span className="h-3 rounded-full bg-muted overflow-hidden" role="cell" aria-hidden="true">
            <span className="block h-full rounded-full bg-primary" style={{ width: `${Math.max(2, (n / max) * 100)}%` }} />
          </span>
          <span className="text-right tabular-nums text-muted-foreground" role="cell">{fmt(n)}</span>
        </div>
      ))}
    </div>
  );
}

export default function CaliforniaGunStatisticsPage() {
  const title = 'California Stolen Gun Statistics (2014 to 2026)';
  const description = `${fmt(T.total)} guns were reported stolen or lost in California from 2014 to October 2026. See them by year, brand, county and police agency, and check a gun's serial free.`;
  const url = 'https://safeorstolen.com/california-stolen-gun-statistics';

  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'Dataset',
      name: 'California lost and stolen gun reports, 2014 to 2026',
      description: `${fmt(T.total)} lost and stolen firearm entries in the California Department of Justice Automated Firearms System, January 1, 2014 to October 5, 2026, counted by year, type, brand, caliber, county and police agency.`,
      url,
      creator: { '@type': 'Organization', name: 'SafeOrStolen', url: 'https://safeorstolen.com' },
      isBasedOn: {
        '@type': 'Dataset',
        name: 'Automated Firearms System lost and stolen entries (Public Records Act request 26-2397)',
        publisher: { '@type': 'GovernmentOrganization', name: 'California Department of Justice, Bureau of Firearms' },
        datePublished: CA_DOJ_RELEASED,
      },
      dateModified: UPDATED,
      spatialCoverage: { '@type': 'Place', name: 'California, United States' },
      temporalCoverage: `2014-01-01/${CA_DOJ_AS_OF}`,
      variableMeasured: ['Reports by year', 'Stolen vs. lost', 'Reports by gun type', 'Reports by brand', 'Reports by caliber', 'Reports by county', 'Reports by police agency'],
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
        { '@type': 'ListItem', position: 2, name: 'Stolen Gun Statistics', item: 'https://safeorstolen.com/stolen-gun-statistics' },
        { '@type': 'ListItem', position: 3, name: 'California', item: url },
      ],
    },
  ];

  const makeMax = CA_DOJ_TOP_MAKES[0][1];

  return (
    <>
      <PageSEO
        title={`${title} | SafeOrStolen`}
        description={description}
        canonical="/california-stolen-gun-statistics"
        structuredData={schema}
        modifiedTime={UPDATED}
        speakableSelectors={['#ca-key-findings']}
      />
      <div className="min-h-screen bg-background text-foreground">
        <section className="px-4 pt-24 pb-12 bg-gradient-to-b from-muted to-background">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-primary font-bold text-sm uppercase tracking-widest mb-3">California DOJ data</p>
            <h1 className="text-3xl md:text-5xl font-black mb-4 leading-tight">California Stolen Gun Statistics</h1>
            <p className="text-lg text-muted-foreground max-w-3xl mx-auto mb-8">
              From January 1, 2014 to October 5, 2026, police across California reported {fmt(T.total)} guns
              stolen or lost to the state. Here's what those reports show, by year, brand, county and agency.
              Buying a gun? Check its serial number first.
            </p>
            <InlineSerialCheck type="firearm" placeholder="Enter a gun's serial number" />
            <p className="text-sm text-muted-foreground mt-3">1 free check when you sign up · No credit card · Updated {UPDATED}</p>
          </div>
        </section>

        <section className="px-4 py-10">
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              [fmt(T.total), 'guns reported'],
              [fmt(T.stolen), 'reported stolen'],
              [fmt(T.lost), 'reported lost'],
              [`About ${perDay}`, 'every day'],
            ].map(([v, l]) => (
              <div key={l} className="rounded-2xl border border-border bg-card p-5 text-center">
                <div className="text-2xl md:text-3xl font-black tabular-nums">{v}</div>
                <div className="text-sm text-muted-foreground mt-1">{l}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="px-4 pb-10">
          <div id="ca-key-findings" className="max-w-3xl mx-auto rounded-2xl border border-primary/30 bg-primary/5 p-6">
            <p className="text-xs font-bold uppercase tracking-wide text-primary mb-2">What stands out</p>
            <ul className="space-y-2 text-muted-foreground leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-foreground">Stolen-gun reports are down.</strong> They peaked at {fmt(peak[1])} in {peak[0]} and
                dropped to {fmt(year2025[1])} in 2025, about {pct(peak[1] - year2025[1], peak[1])} fewer.
              </li>
              <li>
                <strong className="text-foreground">Lost-gun reports are up.</strong> {fmt(firstYear[2])} in {firstYear[0]}, {fmt(year2025[2])} in 2025.
              </li>
              <li>
                <strong className="text-foreground">Most are handguns:</strong> {fmt(handguns)} reports, or {pct(handguns, T.total)} of the total.
              </li>
              <li>
                <strong className="text-foreground">{CA_DOJ_TOP_MAKES[0][0]} and {CA_DOJ_TOP_MAKES[1][0]}</strong> together account
                for about {pct(swGlock, T.total)} of all reports. The {CA_DOJ_TOP_MODEL.name} is the single most reported model.
              </li>
              <li>
                <strong className="text-foreground">{la[0]} County</strong> agencies filed {fmt(la[1])} reports, about one in five statewide.
              </li>
            </ul>
          </div>
        </section>

        <article className="px-4 pb-16">
          <div className="max-w-4xl mx-auto space-y-14">
            <section>
              <h2 className="text-2xl md:text-3xl font-bold mb-2">Guns reported stolen or lost each year</h2>
              <p className="text-muted-foreground mb-6">2026 covers January 1 to October 5 only.</p>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted/60">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Year</th>
                      <th className="px-4 py-3 font-semibold text-right">Stolen</th>
                      <th className="px-4 py-3 font-semibold text-right">Lost</th>
                      <th className="px-4 py-3 font-semibold text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CA_DOJ_BY_YEAR.map(([y, s, l]) => (
                      <tr key={y} className="border-t border-border">
                        <td className="px-4 py-2 font-medium">{y === 2026 ? '2026 (to Oct 5)' : y}</td>
                        <td className="px-4 py-2 text-right tabular-nums">{fmt(s)}</td>
                        <td className="px-4 py-2 text-right tabular-nums">{fmt(l)}</td>
                        <td className="px-4 py-2 text-right tabular-nums text-muted-foreground">{fmt(s + l)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2 className="text-2xl md:text-3xl font-bold mb-2">Most reported gun brands in California</h2>
              <p className="text-muted-foreground mb-6">Stolen and lost reports by manufacturer, 2014 to October 2026.</p>
              <Bars rows={CA_DOJ_TOP_MAKES} max={makeMax} label="Most reported gun brands in California" />
            </section>

            <section>
              <h2 className="text-2xl md:text-3xl font-bold mb-2">Handguns, rifles and shotguns</h2>
              <p className="text-muted-foreground mb-6">Reports by the type of gun listed.</p>
              <Bars rows={CA_DOJ_TYPES} max={CA_DOJ_TYPES[0][1]} label="California gun reports by type" />
            </section>

            <section>
              <h2 className="text-2xl md:text-3xl font-bold mb-2">Most common calibers</h2>
              <p className="text-muted-foreground mb-6">Reports by caliber, where one is listed.</p>
              <Bars rows={CA_DOJ_TOP_CALIBERS} max={CA_DOJ_TOP_CALIBERS[0][1]} label="California gun reports by caliber" />
            </section>

            <section>
              <h2 className="text-2xl md:text-3xl font-bold mb-2">Counties with the most reports</h2>
              <p className="text-muted-foreground mb-6">Counted by the county where the reporting police agency is based.</p>
              <Bars rows={CA_DOJ_TOP_COUNTIES} max={CA_DOJ_TOP_COUNTIES[0][1]} label="California counties with the most gun reports" />
              <p className="mt-4 text-sm">
                <Link to="/california-stolen-gun-statistics/counties" className="text-primary hover:underline">
                  See all 58 California counties, with a free spreadsheet
                </Link>
              </p>
            </section>

            <section>
              <h2 className="text-2xl md:text-3xl font-bold mb-2">Police agencies with the most reports</h2>
              <p className="text-muted-foreground mb-6">Big cities and big sheriff's departments take the most reports, partly because they serve the most people.</p>
              <Bars rows={CA_DOJ_TOP_AGENCIES} max={CA_DOJ_TOP_AGENCIES[0][1]} label="California police agencies with the most gun reports" />
            </section>

            <section>
              <h2 className="text-2xl md:text-3xl font-bold mb-4">Where this data comes from</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  On November 18, 2026, the California Department of Justice's Bureau of Firearms sent SafeOrStolen
                  every lost and stolen gun entry in the state's Automated Firearms System from January 1, 2014 to
                  October 5, 2026. It was a response to our Public Records Act request (DOJ No. 26-2397). Each entry
                  lists whether the gun was stolen or lost, its make, model, caliber and type, the date, and the
                  police agency that entered it.
                </p>
                <p>
                  The state keeps serial numbers and owner details private, so this page shows totals. To check one
                  specific gun, use the free check at the top of the page. It searches {fmt(GUN_NATIONAL.total)} police
                  reports of stolen and lost guns{CA_OLD ? `, including ${fmt(CA_OLD.total)} from California` : ''}, plus
                  live Ohio law-enforcement records and SafeOrStolen's own theft reports.
                </p>
                <p>
                  These counts only include guns someone reported. A rise or drop in a year can reflect how often people
                  report, not just how many guns go missing.
                </p>
              </div>
              <div className="mt-6 rounded-xl border border-border bg-card p-5 text-sm">
                <p className="font-semibold mb-1">How to cite this page</p>
                <p className="text-muted-foreground">
                  SafeOrStolen, "California Stolen Gun Statistics," counts of {fmt(T.total)} lost and stolen gun entries
                  from the California DOJ Automated Firearms System, safeorstolen.com/california-stolen-gun-statistics, {UPDATED}.
                </p>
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
              <p className="text-muted-foreground mb-4">
                Run the serial number before you meet the seller. It takes a few seconds and the first check is free.
              </p>
              <div className="flex flex-wrap gap-3 text-sm">
                <Link to="/gun-serial-number-lookup/california" className="text-primary hover:underline">California gun serial number lookup</Link>
                <Link to="/firearms-check" className="text-primary hover:underline">Free gun serial number lookup</Link>
                <Link to="/stolen-gun-statistics" className="text-primary hover:underline">Stolen gun statistics for every state</Link>
                <Link to="/state-firearm-transfer-laws" className="text-primary hover:underline">Private-sale gun laws by state</Link>
                <Link to="/what-to-do-if-your-gun-is-stolen" className="text-primary hover:underline">What to do if your gun is stolen</Link>
              </div>
            </section>
          </div>
        </article>
      </div>
    </>
  );
}
