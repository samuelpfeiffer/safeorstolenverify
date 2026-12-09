import { RegistryReportNotice } from '@/components/reports/RegistryReportNotice';
import { LookupActivityNotice, type LookupActivity } from '@/components/verification/LookupActivityNotice';
import React from 'react';
import { ShieldLogo } from '@/components/brand/ShieldLogo';
import { cn } from '@/lib/utils';
import {
 ShieldCheck,
 AlertTriangle,
 CheckCircle2,
 Clock,
 Database,
 FileDown,
 Share2,
 Bookmark,
 Sparkles,
 SearchX,
} from 'lucide-react';
import { StoryForm } from '@/components/stories/StoryForm';
import { Button } from '@/components/ui/button';
import { generateVerificationPDF } from '@/services/pdfReportService';
import { toast } from 'sonner';
import { isFirearmItemType } from '@/components/verification/FirearmSourceDisclosure';
import { VerificationRecord } from '@/components/verification/VerificationRecord';
import { CertificateOffer } from '@/components/proof/CertificateOffer';
import { useSubscription } from '@/hooks/useSubscription';
import { PhoneBlacklistOffer } from '@/components/verify-chat/PhoneBlacklistOffer';

// Nov 23 2026: back on. IMEI.info answered a live test lookup (HTTP 200, full blacklist result).
const PHONE_BLACKLIST_FOR_SALE = true;
import { BuyerCheck } from '@/components/verify-chat/BuyerCheck';
import { WatchButton } from '@/components/verify-chat/WatchButton';
import { toCanonicalItemType } from '@/lib/itemType';
import { trackShareCheck } from '@/lib/funnelAnalytics';
import type { AggregatedResult } from '@/services/VerificationService';

// Owner rule: never show supplier names to users. Show the TYPE of source only.
const SOURCE_LABELS: Record<string, string> = {
  'safeorstolen database': 'SafeOrStolen registry',
  bikeindex: 'National stolen-bicycle registry',
  hotgunz: 'Stolen-firearm database',
  firearm_verification: 'Ohio law-enforcement stolen-gun records',
  police_theft_records: 'Police theft records (33 states and DC)',
  imei_verification: 'Lost & stolen phone blacklist',
  vehicle_verification: 'VIN decode, recalls and Arizona law-enforcement records',
  web_scraper: 'Public web search',
  ai_analysis: 'Automated risk review',
};
const sourceLabel = (s: string) => SOURCE_LABELS[String(s).toLowerCase()] ?? String(s).replace(/_/g, ' ');


export type ChatVerifyResult = {
 status: 'safe' | 'stolen' | 'lost' | 'unknown' | 'error';
 identifier: string;
 itemType: string;
 message: string;
 confidence?: number;
 riskLevel?: string;
 sources?: string[];
 providers?: AggregatedResult['providers'];
 timestamp?: string;
 /** Saved check id (verification_searches) for the certificate offer. */
 checkId?: string | null;
 /** Nov 19 2026: repeat-lookup signal from /verify-api (only when unusual). */
 lookupActivity?: LookupActivity | null;
};

interface ResultsPaneProps {
 current: ChatVerifyResult | null;
 history: ChatVerifyResult[];
 onSelectHistory: (r: ChatVerifyResult) => void;
 isAuthenticated: boolean;
 /** Oct 28 2026: render the full result inside the chat (no panel header, no history list). */
 inline?: boolean;
}

// Oct 28 2026 (owner): clean result = green "SAFE" under "NO REPORT FOUND"; stolen = red "STOLEN".
// Possible matches stay amber so a buyer is never told "safe" when a report might match.
const toneFor = (status: ChatVerifyResult['status'], riskLevel?: string, message?: string): {
  Icon: any; color: string; bg: string; border: string; label: string; ring: string; sub?: string;
} => {
 if (status !== 'stolen' && /POSSIBLE MATCH/i.test(message ?? '')) {
 return {
 Icon: AlertTriangle,
 color: 'text-amber-500',
 bg: 'bg-amber-500/10',
 border: 'border-amber-500/40',
 label: 'POSSIBLE MATCH',
 ring: 'ring-amber-500/20',
 };
 }
 if (status === 'unknown' && (riskLevel === 'high' || riskLevel === 'critical')) {
 return {
 Icon: AlertTriangle,
 color: 'text-amber-500',
 bg: 'bg-amber-500/10',
 border: 'border-amber-500/40',
 label: 'WARNING',
 ring: 'ring-amber-500/20',
 };
 }
 switch (status) {
 case 'lost':
 return {
 Icon: AlertTriangle,
 color: 'text-amber-500',
 bg: 'bg-amber-500/10',
 border: 'border-amber-500/40',
 label: 'REPORTED LOST',
 ring: 'ring-amber-500/20',
 };
 case 'stolen':
 return {
 Icon: AlertTriangle,
 color: 'text-red-500',
 bg: 'bg-red-500/10',
 border: 'border-red-500/40',
 label: 'STOLEN',
 sub: 'THEFT REPORT FOUND',
 ring: 'ring-red-500/20',
 };
 case 'safe':
 return {
 Icon: CheckCircle2,
 color: 'text-emerald-500',
 bg: 'bg-emerald-500/10',
 border: 'border-emerald-500/40',
 label: 'SAFE',
 sub: 'NO REPORT FOUND',
 ring: 'ring-emerald-500/20',
 };
 default:
 // No report found in the records searched: shown as SAFE in green (owner decision, Oct 28 2026).
 return {
 Icon: CheckCircle2,
 color: 'text-emerald-500',
 bg: 'bg-emerald-500/10',
 border: 'border-emerald-500/40',
 label: 'SAFE',
 sub: 'NO REPORT FOUND',
 ring: 'ring-emerald-500/20',
 };
 }
};

export const ResultsPane: React.FC<ResultsPaneProps> = ({
 current,
 history,
 onSelectHistory,
 isAuthenticated,
 inline = false,
}) => {
 // Nov 27 2026 (owner decision): the free check gives the answer; the per-source breakdown, the PDF and the
 // dated certificate are the paid full report ($4.99, included with the $10/month plan). 99.5% of people ran
 // one free check and left, so the full report is what earns money. Stolen warnings always stay free.
 const { subscriptionData } = useSubscription();
 const member = subscriptionData?.subscribed === true;
 const handleDownload = () => {
 if (!current) return;
 if (!isAuthenticated) {
 toast.error('Sign in to download PDF reports');
 return;
 }
 try {
 generateVerificationPDF({
 result: {
 identifier: current.identifier,
 itemType: current.itemType,
 finalStatus: current.status,
 confidence: current.confidence ?? 0,
 riskLevel: (current.riskLevel as any) ?? 'medium',
 message: current.message,
 providers: current.providers ?? [],
 checkedSources: current.sources ?? [],
 timestamp: current.timestamp ?? new Date().toISOString(),
 },
 identifier: current.identifier,
 itemType: current.itemType,
 });
 toast.success('PDF report downloaded');
 } catch (e) {
 toast.error('Could not generate PDF');
 }
 };

 // Nov 10 2026: one share action for everyone, signed in or not. The old "Share Link" button
 // asked guests to sign in and called a backend that needs a different input, so no links were made.
 // The link opens SafeOrStolen with this number filled in; the utm tags let GA4 count visitors from shares.
 const handleShare = async (label: string) => {
 if (!current) return;
 const params = new URLSearchParams({
 q: current.identifier,
 utm_source: 'share',
 utm_medium: 'check_link',
 utm_campaign: 'result_share',
 });
 const link = `https://safeorstolen.com/verify?${params.toString()}`;
 const verdict = current.status === 'stolen' ? 'STOLEN (theft report found)' : label === 'SAFE' ? 'SAFE (no report found)' : label;
 const text = `I checked this ${current.itemType} on SafeOrStolen: ${verdict}. Check it yourself:`;
 try {
 if (typeof navigator !== 'undefined' && (navigator as any).share) {
 await (navigator as any).share({ title: 'SafeOrStolen check', text, url: link });
 trackShareCheck('native_share', current.itemType);
 } else {
 await navigator.clipboard.writeText(`${text} ${link}`);
 trackShareCheck('copy_link', current.itemType);
 toast.success('Link copied. Paste it to the buyer or seller.');
 }
 } catch { /* user closed the share sheet */ }
 };

 if (!current) {
 return (
 <div className="h-full flex flex-col">
 <div className="px-5 py-4 border-b border-border">
 <h2 className="text-sm font-semibold flex items-center gap-2">
 <Sparkles className="w-4 h-4 text-primary" />
 Verification Results
 </h2>
 <p className="text-xs text-muted-foreground mt-0.5">
 Your downloadable reports will appear here
 </p>
 </div>

 <div className="flex-1 overflow-y-auto p-5">
 <div className="rounded-2xl border border-dashed border-border bg-card/40 p-6 text-center">
 <div className="flex items-center justify-center mx-auto mb-4">
 <ShieldLogo size={48} />
 </div>
 <h3 className="text-sm font-semibold mb-1">Ready when you are</h3>
 <p className="text-xs text-muted-foreground leading-relaxed">
 Paste an IMEI, VIN, serial, license plate, or marketplace URL on the
 left. Your detailed report — with download &amp; share — appears here.
 </p>
 </div>

 <div className="mt-5 grid grid-cols-2 gap-3">
 <div className="rounded-xl border border-border bg-card/40 p-3">
 <Database className="w-4 h-4 text-primary mb-1.5" />
 <div className="text-[11px] font-semibold">Every source listed</div>
 <div className="text-[10px] text-muted-foreground">
 Our theft reports and web results, plus bike, gun and Arizona vehicle records where they apply
 </div>
 </div>
 <div className="rounded-xl border border-border bg-card/40 p-3">
 <Clock className="w-4 h-4 text-primary mb-1.5" />
 <div className="text-[11px] font-semibold">Results in a few seconds</div>
 <div className="text-[10px] text-muted-foreground">
 Saved to your account with the date
 </div>
 </div>
 <div className="rounded-xl border border-border bg-card/40 p-3">
 <FileDown className="w-4 h-4 text-primary mb-1.5" />
 <div className="text-[11px] font-semibold">PDF reports</div>
 <div className="text-[10px] text-muted-foreground">
 Download proof for any check
 </div>
 </div>
 <div className="rounded-xl border border-border bg-card/40 p-3">
 <Share2 className="w-4 h-4 text-primary mb-1.5" />
 <div className="text-[11px] font-semibold">Shareable links</div>
 <div className="text-[10px] text-muted-foreground">
 Send sellers proof in one click
 </div>
 </div>
 </div>
 </div>
 </div>
 );
 }

 const tone = toneFor(current.status, current.riskLevel, current.message);

 return (
 <div className={inline ? 'mt-3 w-full' : 'h-full flex flex-col'}>
 {!inline && (
 <div className="px-5 py-4 border-b border-border flex items-center justify-between">
 <div>
 <h2 className="text-sm font-semibold flex items-center gap-2">
 <Sparkles className="w-4 h-4 text-primary" />
 Latest Verification
 </h2>
 <p className="text-xs text-muted-foreground mt-0.5">
 {history.length} check{history.length === 1 ? '' : 's'} this session
 </p>
 </div>
 </div>
 )}

 <div className={inline ? 'space-y-4' : 'flex-1 overflow-y-auto p-5 space-y-5'}>
 {/* Verdict banner — largest, first element */}
 <div className={cn('rounded-2xl border-2 p-6 text-center', tone.bg, tone.border, 'ring-1', tone.ring)}>
 <tone.Icon className={cn('w-10 h-10 mx-auto mb-3', tone.color)} />
 {tone.sub && (
 <div className={cn('text-xs sm:text-sm font-bold tracking-widest mb-1.5', tone.color)}>{tone.sub}</div>
 )}
 <div className={cn('text-3xl sm:text-4xl font-extrabold tracking-tight leading-none', tone.color)}>
 {tone.label}
 </div>
 {current.message && (
 <p className="mt-3 text-sm text-foreground/80 leading-relaxed">{current.message}</p>
 )}
 <div className="mt-3 text-xs font-semibold text-foreground">
 {current.itemType.toUpperCase()}{' '}
 <code className="text-xs bg-background/70 px-1.5 py-0.5 rounded-[0.25rem] ml-1">
 {current.identifier}
 </code>
 </div>
 <p className="mt-2 text-xs text-muted-foreground">
 Checked {current.sources?.length ?? 0} source{(current.sources?.length ?? 0) === 1 ? '' : 's'}
 </p>
 </div>


 {/* Oct 28 2026: one-tap share. The link opens SafeOrStolen with this number filled in. */}
 <button
 type="button"
 onClick={() => handleShare(tone.label)}
 className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-xl border border-border bg-card hover:bg-muted/50 text-sm font-semibold"
 >
 <Share2 className="w-4 h-4 text-primary" /> Share this check with the buyer or seller
 </button>

 {/* Dec 8 2026: the registry only grows when owners report thefts. Most serial-number
     checks (consoles, laptops, tools) have no police feed, so owner reports are what
     let the next buyer's check find a stolen item. */}
 {current.status !== 'stolen' && current.status !== 'lost' && (() => {
 const kind = toCanonicalItemType(current.itemType);
 const reportType = kind === 'serial' ? 'electronics' : kind;
 const href = `/report-stolen?type=${encodeURIComponent(reportType)}&id=${encodeURIComponent(current.identifier)}`;
 return (
 <p className="text-xs text-muted-foreground text-center leading-relaxed">
 Was this taken from you?{' '}
 <a href={href} className="text-primary font-semibold hover:underline">File a free theft report</a>{' '}
 with your police report. Once it's reviewed, anyone who checks this number is warned.
 </p>
 );
 })()}

 <RegistryReportNotice providers={current.providers as any} />
 <LookupActivityNotice activity={current.lookupActivity} />

 {/* Stolen alert — daily re-check (Nov 30 2026: every item type; subscribers only, see WatchButton) */}
 {current.status !== 'stolen' &&
 (() => {
 const kind = toCanonicalItemType(current.itemType);
 const invalid = current.providers?.some(
 (p) => (p as { details?: { invalidInput?: boolean } }).details?.invalidInput,
 );
 return !invalid ? (
 <WatchButton key={`watch-${current.identifier}`} identifier={current.identifier} itemType={String(kind || current.itemType || 'other')} />
 ) : null;
 })()}

 {/* Buyer's Check — vehicles with a valid VIN, unless already reported stolen */}
 {toCanonicalItemType(current.itemType) === 'vehicle' &&
 current.status !== 'stolen' &&
 current.identifier.replace(/[\s-]/g, '').length === 17 &&
 !current.providers?.some(
 (p) => p.provider === 'Vehicle_Verification' && (p as { details?: { invalidInput?: boolean } }).details?.invalidInput,
 ) && (
 <BuyerCheck
 key={`${current.identifier}-${current.timestamp ?? ''}`}
 vin={current.identifier}
 providers={current.providers as any}
 checkId={current.checkId}
 />
 )}

 {/* Free phone check: offer the paid blacklist search right here.
     Nov 10 2026: paused (PHONE_BLACKLIST_FOR_SALE = false) — the blacklist service has not returned an answer
     since Oct 21 2026, so we don't sell it until it is confirmed working again. Set to true to bring it back. */}
 {PHONE_BLACKLIST_FOR_SALE && current.status !== 'stolen' &&
 current.providers?.some(
 (p) => p.provider === 'IMEI_Verification' && (p as { details?: { blacklistLocked?: boolean } }).details?.blacklistLocked,
 ) && <PhoneBlacklistOffer key={`bl-${current.identifier}`} imei={current.identifier} />}

 {/* Verification record — rendered for every item type */}
 <VerificationRecord
 identifier={current.identifier}
 itemType={current.itemType}
 status={tone.label === 'SAFE' ? 'NO REPORT FOUND' : tone.label}
 referenceId={current.checkId ?? null}
 timestamp={current.timestamp ?? null}
 />

 <CertificateOffer checkId={current.checkId} sourceCount={current.sources?.length ?? 0} member={member} />

 {/* Sources */}
 {member && current.sources && current.sources.length > 0 && (
 <div>
 <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
 <Database className="w-3 h-3" />
 Sources Checked ({current.sources.length})
 </div>
 <div className="space-y-1.5">
 {current.sources.map((src, i) => {
 const provider = current.providers?.find(
 (p) => p.provider.toLowerCase() === src.toLowerCase(),
 );
 const flagged = provider?.status === 'stolen' || provider?.status === 'lost';
 const details = (provider as { details?: { possibleMatch?: boolean; checked?: boolean } } | undefined)?.details;
 const possible = !flagged && details?.possibleMatch === true;
 // A searched-but-empty source reports 'unknown' with details.checked.
 const searched = provider?.status === 'unknown' && details?.checked === true;
 const unknown = !provider || provider.status === 'error' || (provider.status === 'unknown' && !searched);
 const outcome = flagged
 ? 'theft report found'
 : possible
 ? 'possible match'
 : searched
 ? 'no report found'
 : unknown
 ? 'no data available'
 : 'no theft report found';
 return (
 <div
 key={`${src}-${i}`}
 className="flex items-center justify-between gap-3 text-xs px-3 py-2 rounded-lg bg-card/60 border border-border"
 >
 <span className="text-foreground truncate">{sourceLabel(src)}</span>
 <span
 className={cn(
 'text-[11px] whitespace-nowrap',
 flagged ? 'text-red-500 font-semibold' : possible ? 'text-amber-500 font-semibold' : unknown || searched ? 'text-muted-foreground' : 'text-emerald-500',
 )}
 >
 {outcome}
 </span>
 </div>
 );
 })}
 </div>
 </div>
 )}

 {/* Actions */}
 <div className="space-y-2">
 {member && (
 <Button onClick={handleDownload} className="w-full" size="sm">
 <FileDown className="w-4 h-4 mr-2" />
 Download PDF Report
 </Button>
 )}
 <div className="grid grid-cols-2 gap-2">
 <Button onClick={() => handleShare(tone.label)} variant="outline" size="sm">
 <Share2 className="w-4 h-4 mr-2" />
 Share Link
 </Button>
 <Button
 variant="outline"
 size="sm"
 onClick={() => {
 if (!isAuthenticated) {
 toast.error('Sign in to save to your dashboard');
 return;
 }
 toast.success('Saved to your dashboard');
 }}
 >
 <Bookmark className="w-4 h-4 mr-2" />
 Save
 </Button>
 </div>
 {!isAuthenticated && (
 <p className="text-[10px] text-muted-foreground text-center pt-1">
 <a href="/auth?redirect=/verify" className="text-primary hover:underline">
 Sign in
 </a>{' '}
 to download, share, and save reports
 </p>
 )}
 </div>

 {/* Real customer stories (saved unapproved; Samuel approves before anything shows) */}
 <StoryForm compact />

 {/* Session history */}
 {!inline && history.length > 1 && (
 <div className="pt-2 border-t border-border">
 <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
 Session History
 </div>
 <div className="space-y-1.5">
 {history
 .filter((h) => h.identifier !== current.identifier)
 .slice(0, 8)
 .map((h, i) => {
 const t = toneFor(h.status, h.riskLevel, h.message);
 return (
 <button
 key={`${h.identifier}-${i}`}
 onClick={() => onSelectHistory(h)}
 className="w-full text-left flex items-center gap-2 px-3 py-2 rounded-lg bg-card/40 border border-border/80 hover:border-primary/40 hover:bg-card transition-colors"
 >
 <t.Icon className={cn('w-3.5 h-3.5 shrink-0', t.color)} />
 <span className="text-xs text-foreground truncate flex-1">
 {h.itemType.toUpperCase()} · {h.identifier}
 </span>
 <span className={cn('text-[10px] font-semibold uppercase', t.color)}>
 {h.status}
 </span>
 </button>
 );
 })}
 </div>
 </div>
 )}
 </div>
 </div>
 );
};
