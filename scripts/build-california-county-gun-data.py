"""Build src/data/californiaCountyGunReports.ts and the county CSV from the California DOJ workbook.

Nov 30 2026. Input: the lost and stolen firearm workbook the California Department of Justice sent
SafeOrStolen on Nov 18 2026 (Public Records Act request 26-2397), 151,775 rows, Jan 1 2014 to Oct 5 2026.
Serial numbers in it are all withheld, so only counts come out of it.

Usage: python3 scripts/build-california-county-gun-data.py <workbook.xlsx> <out.ts> <out.csv>

County = characters 3-5 of the reporting agency's ORI code, named with the county table DOJ sent
("Ref Table" columns D-E). Agency names come from the same sheet (columns A-B).
Brand codes are matched by their model names (e.g. GLC "19" = Glock, HIH "C9" = Hi-Point); the
first ten match src/data/californiaGunReports.ts so county and state numbers agree. Codes we
could not match with confidence are left out of the brand lists only (they still count in totals).
"""
import json
import re
import sys

import pandas as pd

MIN_RECORDS_FOR_PAGE = 250

BRANDS = {
    'SW': 'Smith & Wesson', 'GLC': 'Glock', 'SR': 'Ruger', 'SPH': 'Springfield Armory',
    'SPR': 'Springfield Armory', 'SSS': 'SIG Sauer', 'SIG': 'SIG Sauer', 'BER': 'Beretta',
    'CLT': 'Colt', 'REM': 'Remington', 'TAS': 'Taurus', 'MOS': 'Mossberg',
    'BRO': 'Browning', 'WIN': 'Winchester', 'HIH': 'Hi-Point', 'WAL': 'Walther',
    'HEC': 'Heckler & Koch', 'KIE': 'Kimber', 'SAV': 'Savage', 'MAR': 'Marlin',
    'BNL': 'Benelli', 'KHR': 'Kahr', 'PHE': 'Phoenix Arms', 'FOZ': 'CZ',
}
TYPES = {'P': 'Handguns', 'R': 'Rifles', 'S': 'Shotguns'}

AGENCY_FIXED = {
    'LAPD': 'Los Angeles Police Department',
    'LOS ANGELES CO SD': "Los Angeles County Sheriff's Department",
    'GLENN CO SD': "Glenn County Sheriff's Department",
    'SUNNYVALE DPS': 'Sunnyvale Department of Public Safety',
    'LAKE CO DA': "Lake County District Attorney's Office",
    'CA DOJ-BI/BNE, SF': 'California DOJ Bureau of Investigation (San Francisco)',
    'CAL FIRE/ARSON INVESTIGATIONS': 'CAL FIRE Arson Investigations',
    'GOLDEN GT NAT REC PK POLICE SF': 'Golden Gate National Recreation Area Police',
    'NATL PARK SVC-YOSEMITE': 'National Park Service (Yosemite)',
    'SEQUOIA & KINGS CANYON NP LES': 'Sequoia & Kings Canyon National Parks Rangers',
    'SIERRA ARMY DEPOT POLICE': 'Sierra Army Depot Police',
    'TEHAMA MAJOR CRIMES': 'Tehama County Major Crimes Task Force',
    'TRAVIS AFB': 'Travis Air Force Base Security Forces',
    'U.S. ARMY-FT IRWIN PROVOST MAR': 'Fort Irwin Provost Marshal',
    'US BLM-SAN BERNARDINO, LE DIVI': 'Bureau of Land Management Rangers (San Bernardino)',
    'US FEDERAL PROTECTIVE SV': 'Federal Protective Service',
    'USA FED PD-PRESIDIO MNTRY': 'Presidio of Monterey Police',
    'VA POLICE - WLA': 'VA Police (West Los Angeles)',
    'VANDENBERG AFB-30TH SFS': 'Vandenberg 30th Security Forces Squadron',
    'MARIPOSA CO PROBATION': 'Mariposa County Probation',
    'SUTTER COUNTY PROBATION': 'Sutter County Probation',
    'FBI SAN DIEGO': 'FBI (San Diego)',
}
PLACE_FIX = {'S.': 'South', 'W.': 'West', 'MT.': 'Mount', 'ST.': 'St.', 'GT': 'Gate'}


def title(words: str) -> str:
    out = []
    for w in words.split():
        if w in PLACE_FIX:
            out.append(PLACE_FIX[w])
        elif w == '&':
            out.append(w)
        else:
            out.append(w[:1].upper() + w[1:].lower())
    return ' '.join(out)


def agency_name(raw: str) -> str:
    raw = re.sub(r'\s+', ' ', str(raw)).strip()
    if raw in AGENCY_FIXED:
        return AGENCY_FIXED[raw]
    if raw.startswith('FBI-'):
        return f'FBI ({title(raw[4:])})'
    if raw.startswith('CHP-'):
        place = re.sub(r'\s*(COMM CTR|#\d+)\s*$', '', raw[4:]).strip()
        return f'California Highway Patrol ({title(place.replace("/", " / "))})'
    m = re.match(r"^(.*?) (CO|COUNTY) (SO|SHERIFF|SHERIFF'S OFFICE)$", raw)
    if m:
        return f"{title(m.group(1))} County Sheriff's Office"
    if raw.endswith(' PD'):
        return f'{title(raw[:-3])} Police Department'
    return title(raw)


def parse_date(s):
    if s is None or (isinstance(s, float) and pd.isna(s)):
        return pd.NaT
    s = str(s)
    if '/' in s:
        return pd.to_datetime(s, format='%m/%d/%Y', errors='coerce')
    if s.replace('.', '', 1).isdigit():
        return pd.Timestamp('1899-12-30') + pd.Timedelta(days=float(s))
    return pd.to_datetime(s, errors='coerce')


def slugify(name: str) -> str:
    return re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-') + '-county'


def main(xlsx: str, out_ts: str, out_csv: str) -> None:
    df = pd.read_excel(xlsx, sheet_name='Sheet1', dtype=str)
    ref = pd.read_excel(xlsx, sheet_name='Ref Table', dtype=str, header=None)
    df.columns = ['code', 'serial', 'make', 'model', 'caliber', 'type', 'date', 'ori']
    agencies = {str(k).strip(): str(v) for k, v in zip(ref[0].iloc[1:], ref[1].iloc[1:]) if pd.notna(k)}
    counties = {str(k).strip().zfill(3): str(v).strip() for k, v in zip(ref[3].iloc[1:], ref[4].iloc[1:]) if pd.notna(k)}

    df['county'] = df['ori'].str[2:5].map(counties)
    df['year'] = df['date'].map(parse_date).dt.year
    df['stolen'] = df['code'].str.startswith('S')
    df['brand'] = df['make'].map(BRANDS)
    df['tname'] = df['type'].map(TYPES).fillna('Other or not listed')
    df['agency'] = df['ori'].map(agencies).map(lambda a: agency_name(a) if isinstance(a, str) else None)

    # Real California counties only (the county table also lists federal agencies with a "*US ..." name).
    df = df[df['county'].notna() & ~df['county'].str.startswith('*')]

    rows, csv_rows = [], []
    for name, g in df.groupby('county'):
        pretty = title(name)
        years = []
        for y, yg in g.groupby('year'):
            s, n = int(yg['stolen'].sum()), int(len(yg))
            years.append([int(y), s, n - s])
            csv_rows.append((pretty, int(y), s, n - s))
        rows.append({
            'slug': slugify(pretty),
            'name': pretty,
            'total': int(len(g)),
            'stolen': int(g['stolen'].sum()),
            'lost': int((~g['stolen']).sum()),
            'byYear': years,
            'types': [[k, int(v)] for k, v in g['tname'].value_counts().items()],
            'brands': [[k, int(v)] for k, v in g['brand'].value_counts().head(5).items()],
            'agencies': [[k, int(v)] for k, v in g['agency'].value_counts().head(5).items()],
            'agencyCount': int(g['ori'].nunique()),
            'hasPage': bool(len(g) >= MIN_RECORDS_FOR_PAGE),
        })
    rows.sort(key=lambda r: -r['total'])

    header = (
        "// Generated Nov 30 2026 by scripts/build-california-county-gun-data.py from the California DOJ\n"
        "// lost and stolen firearm workbook (Public Records Act request 26-2397, released Nov 18 2026),\n"
        "// Jan 1 2014 to Oct 5 2026. Counts only: DOJ withheld every serial number.\n"
        "// County = where the reporting police agency is based. Do not edit by hand; re-run the script.\n\n"
    )
    body = (
        "export interface CaCountyGunReport {\n"
        "  slug: string;\n  name: string;\n  total: number;\n  stolen: number;\n  lost: number;\n"
        "  /** [year, stolen, lost]; 2026 runs to Oct 5 */\n  byYear: [number, number, number][];\n"
        "  types: [string, number][];\n  brands: [string, number][];\n  agencies: [string, number][];\n"
        "  agencyCount: number;\n  /** counties with at least " + str(MIN_RECORDS_FOR_PAGE) + " reports get their own page */\n"
        "  hasPage: boolean;\n}\n\n"
        f"export const CA_COUNTY_MIN_FOR_PAGE = {MIN_RECORDS_FOR_PAGE};\n\n"
        "export const CA_COUNTY_GUN_REPORTS: CaCountyGunReport[] = "
        + json.dumps(rows, ensure_ascii=False, separators=(',', ':'))
        + ";\n\n"
        "export function caCountyBySlug(slug: string): CaCountyGunReport | undefined {\n"
        "  return CA_COUNTY_GUN_REPORTS.find((c) => c.hasPage && c.slug === slug);\n}\n"
    )
    with open(out_ts, 'w', encoding='utf-8') as f:
        f.write(header + body)

    csv_rows.sort(key=lambda r: (r[0], r[1]))
    with open(out_csv, 'w', encoding='utf-8') as f:
        f.write('county,year,stolen,lost,total\n')
        for c, y, s, l in csv_rows:
            f.write(f'{c},{y},{s},{l},{s + l}\n')
    print(f'{len(rows)} counties, {sum(r["hasPage"] for r in rows)} with pages, {sum(r["total"] for r in rows)} records')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3])
