"""Import a police agency's stolen/lost firearm records (from a public records request) into public.theft_records.

Built Nov 12 2026 so newer gun data from records requests can go live the day it arrives.
Every row keeps its agency, state, report date and case number, so results always show where and
when a gun was reported. Rows without a serial number are skipped. Re-running the same file is safe:
rows already loaded for this source (same case number + serial) are not inserted twice.

Usage:
  SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... python3 scripts/import_agency_guns.py \
      --file atlanta_2018_2026.csv --source-key atlanta_pd_2026 --agency "ATLANTA PD" --state GA \
      [--map serial="Serial No" make="Make" model="Model" caliber="Cal" date="Report Date" case="Case #" status="Status"] \
      [--dry-run]

--map lets you name the agency's own column headers. Without it, common header names are detected.
Accepts .csv or .xlsx (needs openpyxl for .xlsx).
"""
import argparse, csv, os, re, sys
from datetime import datetime

GUESSES = {
    "serial": ["serial", "serial number", "serial no", "serial_number", "serial #", "ser", "serialnumber"],
    "make": ["make", "manufacturer", "brand"],
    "model": ["model"],
    "caliber": ["caliber", "cal", "calibre"],
    "type": ["type", "gun type", "firearm type", "weapon type"],
    "date": ["date reported", "report date", "reported date", "date", "reported", "offense date", "stolen date"],
    "case": ["case number", "case", "case #", "report number", "incident number", "complaint number"],
    "status": ["status", "property status", "disposition"],
    "recovered": ["recovery date", "date recovered", "recovered date"],
}
DATE_FORMATS = ["%Y-%m-%d", "%m/%d/%Y", "%m/%d/%y", "%Y-%m-%dT%H:%M:%S", "%Y-%m-%d %H:%M:%S", "%m/%d/%Y %H:%M", "%d-%b-%Y"]


def read_rows(path):
    if path.lower().endswith(".xlsx"):
        import openpyxl
        ws = openpyxl.load_workbook(path, read_only=True).active
        it = ws.iter_rows(values_only=True)
        head = [str(h or "").strip() for h in next(it)]
        return head, [dict(zip(head, ["" if v is None else str(v) for v in r])) for r in it]
    with open(path, newline="", encoding="utf-8-sig", errors="replace") as f:
        rd = csv.DictReader(f)
        return [h.strip() for h in rd.fieldnames], list(rd)


def pick(headers, field, explicit):
    if field in explicit:
        return explicit[field]
    low = {h.lower().strip(): h for h in headers}
    for g in GUESSES[field]:
        if g in low:
            return low[g]
    return None


def parse_date(v):
    v = (v or "").strip()
    for f in DATE_FORMATS:
        try:
            return datetime.strptime(v[:19], f).date()
        except ValueError:
            pass
    return None


def norm_status(v, recovered_val):
    s = (v or "").strip().lower()
    if (recovered_val or "").strip() or "recover" in s or "clear" in s or "located" in s or "returned" in s:
        return "recovered"
    if "lost" in s:
        return "lost"
    return "stolen"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--file", required=True)
    ap.add_argument("--source-key", required=True, help="e.g. atlanta_pd_2026 (one per delivered file)")
    ap.add_argument("--agency", required=True)
    ap.add_argument("--state", required=True)
    ap.add_argument("--city")
    ap.add_argument("--map", nargs="*", default=[])
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    explicit = dict(m.split("=", 1) for m in a.map)
    headers, raw = read_rows(a.file)
    cols = {k: pick(headers, k, explicit) for k in GUESSES}
    if not cols["serial"]:
        sys.exit(f"No serial number column found. Headers: {headers}. Use --map serial=\"Header Name\".")
    print("column map:", cols)

    out, skipped = [], 0
    for r in raw:
        g = lambda k: (r.get(cols[k]) or "").strip() if cols[k] else ""
        serial_raw = g("serial")
        serial = re.sub(r"[^A-Z0-9]", "", serial_raw.upper())
        # Placeholder serials ("UNKNOWN", "NONE", "N/A") can't be matched safely.
        if len(serial) < 4 or serial in {"UNKNOWN", "NONE", "NA", "UNK", "NOSERIAL", "OBLITERATED"}:
            skipped += 1
            continue
        d = parse_date(g("date"))
        case = g("case") or None
        out.append({
            "item_type": "firearm",
            "identifier_norm": serial,
            "identifier_raw": serial_raw,
            "make": g("make") or None,
            "model": g("model") or None,
            "caliber": g("caliber") or None,
            "item_type_detail": g("type") or None,
            "status": norm_status(g("status"), g("recovered")),
            "reported_date": d.isoformat() if d else None,
            "reported_year": d.year if d else None,
            "state": a.state.upper(),
            "city": a.city,
            "agency": a.agency.upper(),
            "case_number": case,
            "source_key": a.source_key,
            "source_record_id": f"{case or ''}:{serial}",
        })

    years = sorted({r["reported_year"] for r in out if r["reported_year"]})
    print(f"rows ready: {len(out)}  skipped (no usable serial): {skipped}  years: {years[:1]}..{years[-1:]}")
    print("status counts:", {s: sum(1 for r in out if r["status"] == s) for s in ("stolen", "lost", "recovered")})
    if a.dry_run:
        print("dry run, nothing written. First row:", out[:1])
        return

    from supabase import create_client
    sb = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_SERVICE_ROLE_KEY"])
    have = set()
    page = 0
    while True:
        res = sb.table("theft_records").select("source_record_id").eq("source_key", a.source_key).range(page, page + 999).execute()
        have.update(x["source_record_id"] for x in res.data)
        if len(res.data) < 1000:
            break
        page += 1000
    new = [r for r in out if r["source_record_id"] not in have]
    print(f"already loaded: {len(out) - len(new)}  inserting: {len(new)}")
    for i in range(0, len(new), 1000):
        sb.table("theft_records").insert(new[i:i + 1000]).execute()
        print("inserted", i + len(new[i:i + 1000]))
    print("done")


if __name__ == "__main__":
    main()