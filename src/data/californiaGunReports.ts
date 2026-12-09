// Nov 30 2026: counted from the California Department of Justice workbook released to SafeOrStolen
// on Nov 18 2026 under the California Public Records Act (DOJ request 26-2397). Source: lost and stolen
// firearm entries in the DOJ Automated Firearms System, Jan 1 2014 to Oct 5 2026, 151,775 rows.
// DOJ withheld every serial number, so these are counts only; nothing here is searchable by serial.
// Make codes were matched to brands by their model names (e.g. "XD9101" = Springfield Armory).
// Counties come from the reporting agency's ORI code, using the county table DOJ sent with the data.

export const CA_DOJ_AS_OF = '2026-10-05';
export const CA_DOJ_RELEASED = '2026-11-18';

export const CA_DOJ_TOTALS = { total: 151775, stolen: 126757, lost: 25018 };

// [year, stolen, lost]. 2026 runs only through Oct 5.
export const CA_DOJ_BY_YEAR: [number, number, number][] = [
  [2014, 10948, 1333], [2015, 11931, 1635], [2016, 12557, 1747], [2017, 12534, 2129],
  [2018, 11002, 2027], [2019, 10237, 2186], [2020, 9240, 1952], [2021, 8719, 2039],
  [2022, 9013, 1971], [2023, 9341, 2011], [2024, 8665, 1986], [2025, 7809, 2295],
  [2026, 4761, 1707],
];

export const CA_DOJ_TYPES: [string, number][] = [
  ['Handguns', 115572], ['Rifles', 22266], ['Shotguns', 12086], ['Other or not listed', 1851],
];

export const CA_DOJ_TOP_MAKES: [string, number][] = [
  ['Smith & Wesson', 23797], ['Glock', 22279], ['Ruger', 12903], ['Springfield Armory', 9950],
  ['SIG Sauer', 7244], ['Beretta', 5794], ['Colt', 4716], ['Remington', 4391], ['Taurus', 3268],
  ['Mossberg', 3057],
];

export const CA_DOJ_TOP_CALIBERS: [string, number][] = [
  ['9mm', 43718], ['.22', 16154], ['.40', 16152], ['.45', 14828], ['12 gauge', 10426],
  ['.38', 9804], ['.357', 7431], ['.380', 6716], ['5.56mm', 3525], ['.223', 2524],
];

export const CA_DOJ_TOP_COUNTIES: [string, number][] = [
  ['Los Angeles', 30146], ['Riverside', 12110], ['San Bernardino', 11987], ['Kern', 7941],
  ['Sacramento', 7655], ['San Diego', 7168], ['Orange', 6823], ['San Joaquin', 6047],
  ['Fresno', 6019], ['Alameda', 4260],
];

export const CA_DOJ_TOP_AGENCIES: [string, number][] = [
  ['Los Angeles Police Department', 11893],
  ["Los Angeles County Sheriff's Department", 9844],
  ["Riverside County Sheriff's Office", 7337],
  ["San Bernardino County Sheriff's Office", 7292],
  ['Bakersfield Police Department', 3648],
  ["Sacramento County Sheriff's Office", 3470],
  ['Fresno Police Department', 3396],
  ["Kern County Sheriff's Office", 3203],
  ['Stockton Police Department', 2863],
  ['Sacramento Police Department', 2776],
];

// Glock 19 is the single most common make + model pair (exact "19" under Glock).
export const CA_DOJ_TOP_MODEL = { name: 'Glock 19', count: 3900 };
