import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, ImageIcon, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PROOF_CATEGORY_LABELS } from '@/features/proof/constants';
import type { PublicProofRecord } from '@/features/proof/api';

/**
 * Nov 30 2026: seller share kit on an issued certificate (/proof/$id), shown only when the result
 * is not flagged. Sellers download a square "Checked on SafeOrStolen" picture to add to their listing
 * photos, copy a line for the description, or share the link. Same idea as dealers showing a
 * vehicle history report on every car listing: every listing photo shows buyers where to check.
 * The picture is drawn in the browser from the record itself; nothing is uploaded or stored.
 */

const SIZE = 1080;
const SITE = 'safeorstolen.com';

function escapeXml(s: string) {
  return s.replace(/[<>&'"]/g, (ch) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[ch] as string);
}

export function buildBadgeSvg(opts: { id: string; category: string; masked: string; checkedOn: string }) {
  const { id, category, masked, checkedOn } = opts;
  const font = "font-family='Arial, Helvetica, sans-serif'";
  return `<svg xmlns='http://www.w3.org/2000/svg' width='${SIZE}' height='${SIZE}' viewBox='0 0 ${SIZE} ${SIZE}'>
  <rect width='${SIZE}' height='${SIZE}' fill='#ffffff'/>
  <rect x='24' y='24' width='${SIZE - 48}' height='${SIZE - 48}' rx='40' fill='#f0fdf4' stroke='#16a34a' stroke-width='8'/>
  <text x='540' y='150' text-anchor='middle' ${font} font-size='56' font-weight='700' fill='#0f172a'>SafeOrStolen</text>
  <circle cx='540' cy='330' r='112' fill='#16a34a'/>
  <path d='M480 332 l42 42 l84 -92' fill='none' stroke='#ffffff' stroke-width='26' stroke-linecap='round' stroke-linejoin='round'/>
  <text x='540' y='540' text-anchor='middle' ${font} font-size='60' font-weight='700' fill='#14532d'>Checked on SafeOrStolen</text>
  <text x='540' y='620' text-anchor='middle' ${font} font-size='36' fill='#166534'>No theft report found in the records searched</text>
  <text x='540' y='730' text-anchor='middle' ${font} font-size='44' font-weight='700' fill='#0f172a'>${escapeXml(category)} ending ${escapeXml(masked)}</text>
  <text x='540' y='795' text-anchor='middle' ${font} font-size='40' fill='#334155'>Checked ${escapeXml(checkedOn)}</text>
  <text x='540' y='900' text-anchor='middle' ${font} font-size='32' fill='#0f172a'>See the record: ${SITE}/proof/${escapeXml(id)}</text>
  <text x='540' y='975' text-anchor='middle' ${font} font-size='28' fill='#475569'>Check any serial number, IMEI or VIN at ${SITE}</text>
</svg>`;
}

async function svgToPngBlob(svg: string): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('badge image did not load'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no canvas');
    ctx.drawImage(img, 0, 0, SIZE, SIZE);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('no png'))), 'image/png'),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const CertificateShareKit: React.FC<{ record: PublicProofRecord }> = ({ record }) => {
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const recordUrl = `https://${SITE}/proof/${record.id}`;
  const checkedOn = new Date(record.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const category = PROOF_CATEGORY_LABELS[record.category] ?? 'Item';
  const masked = (record.identifier_masked || '').replace(/^[.…\s]+/, '') || '????';
  const listingText = `${category} checked on SafeOrStolen on ${checkedOn}: no theft report found in the records searched. See the record: ${recordUrl}`;

  const svg = useMemo(
    () => buildBadgeSvg({ id: record.id, category, masked, checkedOn }),
    [record.id, category, masked, checkedOn],
  );
  const preview = useMemo(() => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, [svg]);

  const download = async () => {
    setSaving(true);
    setNote(null);
    try {
      const blob = await svgToPngBlob(svg);
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `safeorstolen-checked-${record.id}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch {
      setNote('Long-press or right-click the picture above to save it.');
    } finally {
      setSaving(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(listingText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setNote('Select the text above and copy it.');
    }
  };

  const share = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: 'Checked on SafeOrStolen', text: listingText, url: recordUrl });
        return;
      } catch {
        /* closed by the user */
      }
    }
    copy();
  };

  return (
    <section aria-labelledby="share-kit-heading" className="rounded-xl border border-border bg-card/60 p-5 space-y-4 print:hidden">
      <div>
        <h2 id="share-kit-heading" className="text-lg font-semibold text-foreground flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-primary" aria-hidden="true" />
          Show buyers you checked
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Add this picture as the last photo in your listing and paste the line below into the description. Buyers see the
          check date and can open this record to confirm it.
        </p>
      </div>

      <img
        src={preview}
        alt={`Checked on SafeOrStolen: ${category} ending ${masked}, checked ${checkedOn}`}
        width={360}
        height={360}
        className="mx-auto w-full max-w-[360px] rounded-lg border border-border"
      />

      <div className="flex flex-wrap gap-2">
        <Button onClick={download} disabled={saving} className="flex-1 min-w-[160px]">
          <Download className="w-4 h-4 mr-2" aria-hidden="true" />
          {saving ? 'Saving…' : 'Download picture'}
        </Button>
        <Button onClick={share} variant="outline" className="flex-1 min-w-[120px]">
          <Share2 className="w-4 h-4 mr-2" aria-hidden="true" />
          Share
        </Button>
      </div>

      <div className="space-y-2">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Line for your listing</p>
        <p className="rounded-lg bg-muted/50 p-3 text-sm text-foreground break-words">{listingText}</p>
        <Button onClick={copy} variant="ghost" size="sm">
          {copied ? <Check className="w-4 h-4 mr-1" aria-hidden="true" /> : <Copy className="w-4 h-4 mr-1" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy the line'}
        </Button>
      </div>

      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </section>
  );
};

export default CertificateShareKit;
