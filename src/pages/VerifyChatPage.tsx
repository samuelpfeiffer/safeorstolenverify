import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ShieldLogo } from '@/components/brand/ShieldLogo';
import { SearchPricingNotice } from '@/components/SearchPricingNotice';
import { FREE_SEARCHES_PAUSED } from '@/lib/searchPricingPolicy';
import { Helmet } from 'react-helmet-async';
import { useNavigate, useSearchParams } from '@/lib/router-compat';
import { savePendingCheck } from '@/lib/pendingCheck';
import { motion, AnimatePresence } from 'framer-motion';
import {
 Paperclip,
 Camera,
 Sparkles,
 AlertTriangle,
 CheckCircle2,
 Loader2,
 Image as ImageIcon,
 X,
 Mic,
 MicOff,
 PanelRightOpen,
 PanelRightClose,
 Shield,
 Menu,
 Copy,
 RefreshCw,
 Check,
 ArrowUp,
 ScanLine,
 PanelLeftClose,
 PanelLeftOpen,
 Plus,
 Smartphone,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { requestVerification } from '@/lib/verification/verifyClient';
import { toCanonicalItemType } from '@/lib/itemType';
import { useAuth } from '@/lib/auth';
import { REQUIRE_ACCOUNT_FOR_CHECKS, ACCOUNT_PROMPT_TEXT } from '@/lib/checkAccess';
import { toast } from 'sonner';
import { useVoiceSearch } from '@/hooks/useVoiceSearch';
import { canNativeScan, nativeScan } from '@/mobile/utils/nativeScan';
import { useVerifyGate, getOrCreateFingerprint } from '@/hooks/useVerifyGate';
import { usePendingVerification } from '@/hooks/usePendingVerification';
import { AccountRequiredPrompt } from '@/components/verify-chat/AccountRequiredPrompt';
import { CertificateOffer } from '@/components/proof/CertificateOffer';
import { LimitPayOffer } from '@/components/verify-chat/LimitPayOffer';
import { SaveHistoryPrompt } from '@/components/verify-chat/SaveHistoryPrompt';
import { BulkChatRun, parseRows, remainingRows, MAX_ROWS, type BulkRow } from '@/components/premium/BulkVerification';
import { ResultsPane, type ChatVerifyResult } from '@/components/verify-chat/ResultsPane';
import { ConversationSidebar } from '@/components/verify-chat/ConversationSidebar';
import { useChatThreads, type ChatMessage, type Attachment } from '@/hooks/useChatThreads';
import { streamChatReply } from '@/components/verify-chat/streamChatReply';
import { resolveVerificationInputType } from '@/lib/verificationInputType';
import { coverageQuestion, coverageReply, extractIdentifier, hintForCategory } from '@/lib/chatIntent';
// Nov 23 2026: live barcode scanner (IMEI Code 128, VIN Code 39, serial labels, QR) on the public check page.
const BarcodeScanner = React.lazy(() => import('@/components/hero/QrScanner'));

const URL_REGEX = /^https?:\/\/[^\s]+$/i;
const IDENTIFIER_REGEX = /^[A-Z0-9\-\s]{4,30}$/i;

// Nov 1 2026: tapping one of these no longer fills a made-up number (that wasted a visitor's
// only free check). It focuses the box and shows where to find that number instead.
const EXAMPLE_PROMPTS = [
 // Nov 25 2026 (owner): show every kind of item people can check, not just four.
 { tag: 'IMEI', itemType: 'phone', label: 'Phone', text: "Enter the phone's IMEI (dial *#06# to see it)" },
 { tag: 'GUN', itemType: 'firearm', label: 'Gun', text: 'Enter the serial number stamped on the frame or receiver' },
 { tag: 'VIN', itemType: 'vehicle', label: 'Car or truck', text: 'Enter the 17-character VIN' },
 { tag: 'PLATE', itemType: 'plate', label: 'License plate', text: 'Enter the license plate number' },
 { tag: 'BIKE', itemType: 'bicycle', label: 'Bike', text: 'Enter the frame serial (under the bottom bracket)' },
 { tag: 'CONSOLE', itemType: 'serial', label: 'Game console', text: "Enter the console's serial (in its system settings)" },
 { tag: 'TOOL', itemType: 'serial', label: 'Tool', text: "Enter the serial from the tool's nameplate" },
 { tag: 'APPLIANCE', itemType: 'serial', label: 'Appliance', text: 'Enter the serial from the rating label' },
 { tag: 'ELECTRONICS', itemType: 'serial', label: 'Laptop or electronics', text: 'Enter the serial number from the label or settings' },
];


// Oct 28 2026 (owner): everything happens on this one page. The left menu opens these pages on the
// right side (like Claude), with a Back to chat button, instead of leaving /verify.
const IN_PAGE_VIEWS: Record<string, { title: string; Comp: React.LazyExoticComponent<React.ComponentType<any>> }> = {
  '/dashboard': { title: 'Dashboard', Comp: React.lazy(() => import('@/pages/DashboardPage')) },
  '/my-items': { title: 'My items', Comp: React.lazy(() => import('@/pages/MyItemsPage')) },
  '/report-stolen': { title: 'Report a theft', Comp: React.lazy(() => import('@/pages/ReportStolenPage')) },
  '/profile': { title: 'Settings', Comp: React.lazy(() => import('@/pages/ProfilePage')) },
  '/pricing': { title: 'Plans & billing', Comp: React.lazy(() => import('@/pages/PricingPage')) },
};

const VerifyChatPage: React.FC = () => {
 // ─── ALL HOOKS DECLARED UP-FRONT, IN A STABLE ORDER ─────────────────
 const navigate = useNavigate();
 const { user, initialized: authReady } = useAuth();
 const { checkGate, checksRemaining } = useVerifyGate();
 const [searchParams, setSearchParams] = useSearchParams();

 const {
 threads,
 active,
 activeId,
 setActiveId,
 createThread,
 deleteThread,
 renameThread,
 setMessages,
 addResult,
 } = useChatThreads();

 const [input, setInput] = useState('');
 const [hint, setHint] = useState<string | null>(null);
 const [attachment, setAttachment] = useState<Attachment | null>(null);
 const [isThinking, setIsThinking] = useState(false);
 const [currentResult, setCurrentResult] = useState<ChatVerifyResult | null>(null);
 const [resultsOpenMobile, setResultsOpenMobile] = useState(false);
 // ?view=/dashboard (etc.) opens that left-menu page on the right when the chat loads.
 const [mainView, setMainView] = useState<string | null>(() => {
 if (typeof window === 'undefined') return null;
 const v = new URLSearchParams(window.location.search).get('view');
 return v && IN_PAGE_VIEWS[v] ? v : null;
 });
 // Oct 28 2026 (owner): Claude-style. The full report/certificate opens in a right panel; the chat keeps a small card.
 const [reportOpen, setReportOpen] = useState(false);
 const [sidebarOpenMobile, setSidebarOpenMobile] = useState(false);
 const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
 const [pendingIdentifier, setPendingIdentifier] = useState<string | null>(null);
 const { savePendingVerification } = usePendingVerification();

 const fileInputRef = useRef<HTMLInputElement>(null);
 const cameraInputRef = useRef<HTMLInputElement>(null);
 const [barcodeOpen, setBarcodeOpen] = useState(false);
 const scrollRef = useRef<HTMLDivElement>(null);
 const textareaRef = useRef<HTMLTextAreaElement>(null);
 const consumedParamRef = useRef(false);
 // Type hint from tool pages (e.g. ?type=firearm). Gun serials look like any serial, so the hint matters.
 const typeHintRef = useRef<string | null>(null);
 const plateStateRef = useRef<string | null>(null);
 // Nov 11 2026: the kind of item the visitor just talked about ("can you check guns?", "gun 61050").
 // Used only when the number itself doesn't show what it is, so a gun serial runs the gun check.
 const topicHintRef = useRef<string | null>(null);

 const voice = useVoiceSearch({
 onResult: (text) => setInput((prev) => (prev ? `${prev} ${text}` : text)),
 });

 // ─── DERIVED VALUES ────────────────────────────────────────────────
 const isAuthenticated = !!user;
 const messages = active?.messages || [];
 const sessionResults = active?.results || [];
 const showWelcome = !messages.some((m) => m.role === 'user') && !isThinking;

 // ─── EFFECTS ───────────────────────────────────────────────────────
 useEffect(() => {
 if (isAuthenticated) setPendingIdentifier(null);
 }, [isAuthenticated]);

 useEffect(() => {
 setCurrentResult(sessionResults[0] || null);
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [activeId]);

 useEffect(() => {
 if (scrollRef.current) {
 scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
 }
 }, [messages.length, isThinking]);

 useEffect(() => {
 if (textareaRef.current) {
 textareaRef.current.style.height = 'auto';
 textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
 }
 }, [input]);

 // ⌘K / Ctrl+K to focus composer; ⌘B / Ctrl+B to toggle sidebar; ⌘N for new thread
 useEffect(() => {
 const onKey = (e: KeyboardEvent) => {
 const mod = e.metaKey || e.ctrlKey;
 if (!mod) return;
 if (e.key === 'k' || e.key === 'K') {
 e.preventDefault();
 textareaRef.current?.focus();
 } else if (e.key === 'b' || e.key === 'B') {
 e.preventDefault();
 setSidebarCollapsed((v) => !v);
 } else if ((e.key === 'n' || e.key === 'N') && e.shiftKey) {
 e.preventDefault();
 createThread();
 }
 };
 window.addEventListener('keydown', onKey);
 return () => window.removeEventListener('keydown', onKey);
 }, [createThread]);

 // ─── CALLBACKS ─────────────────────────────────────────────────────
 const addMessage = useCallback(
 (msg: Omit<ChatMessage, 'id'>): string => {
 const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
 setMessages((prev) => [...prev, { ...msg, id }]);
 return id;
 },
 [setMessages]);

 const updateMessage = useCallback(
 (id: string, patch: Partial<ChatMessage>) => {
 setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
 },
 [setMessages]);

 const startBulk = useCallback((rows: BulkRow[], label: string) => {
 addMessage({ role: 'user', content: label });
 // Nov 30 2026: bulk checks need a free account too (see src/lib/checkAccess.ts).
 if (REQUIRE_ACCOUNT_FOR_CHECKS && !user) {
 setPendingIdentifier('');
 addMessage({ role: 'assistant', content: ACCOUNT_PROMPT_TEXT });
 return;
 }
 if (rows.length > MAX_ROWS) {
 addMessage({ role: 'assistant', content: `That list has ${rows.length} items. I can check up to ${MAX_ROWS} at a time, so split it into smaller lists and send them one by one.` });
 return;
 }
 addMessage({
 role: 'assistant',
 content: `Checking ${rows.length} items. Results appear below as each one finishes, and you can download them all as a spreadsheet when it's done.`,
 bulk: { rows },
 });
 }, [addMessage, user]);

 const handleFile = useCallback((file: File) => {
 // Nov 3 2026: bulk checking lives here now. A CSV or text list runs as a bulk check in the chat.
 if (/\.(csv|txt)$/i.test(file.name) || file.type === 'text/csv' || file.type === 'text/plain') {
 file.text().then((text) => {
 const rows = parseRows(text, '');
 if (rows.length === 0) { toast.error('No serial numbers found in that file.'); return; }
 startBulk(rows, `📄 ${file.name} (${rows.length} items)`);
 }).catch(() => toast.error('Could not read that file.'));
 return;
 }
 if (!file.type.startsWith('image/')) {
 toast.error('Attach a photo of the label, or a .csv or .txt list for a bulk check');
 return;
 }
 if (file.size > 10 * 1024 * 1024) {
 toast.error('Image must be under 10MB');
 return;
 }
 const reader = new FileReader();
 reader.onload = (e) => {
 const dataUrl = e.target?.result as string;
 setAttachment({ kind: 'image', dataUrl, name: file.name });
 };
 reader.readAsDataURL(file);
 }, [startBulk]);

 // Nov 14 2026: in the Google Play / App Store app, Scan opens the phone's native barcode scanner
 // (IMEI, serial and VIN barcodes) and fills the box. The website keeps its live web scanner.
 const handleScan = useCallback(async () => {
 if (!canNativeScan()) {
 setBarcodeOpen(true);
 return;
 }
 try {
 const result = await nativeScan();
 if (result.status === 'scanned') {
 setInput(result.value);
 textareaRef.current?.focus();
 toast.success('Scanned. Check the number, then tap Submit.');
 } else if (result.status === 'preparing') {
 toast.message('Getting the scanner ready. Try Scan again in a few seconds.');
 } else if (result.status === 'denied') {
 toast.error('Allow camera access for SafeOrStolen in Settings to scan, or take a photo instead.');
 cameraInputRef.current?.click();
 }
 } catch (err) {
 console.error('Native scan failed:', err);
 setBarcodeOpen(true);
 }
 }, []);

 const publishResult = useCallback(
 (r: ChatVerifyResult) => {
 setCurrentResult(r);
 setReportOpen(true);
 addResult(r);
 setResultsOpenMobile(true);
 },
 [addResult]);

 const looksLikeIdentifier = useCallback((text: string) => {
 const t = text.trim();
 if (!t) return false;
 // URLs always count
 if (URL_REGEX.test(t)) return true;
 // Must be a single token (no spaces) to be considered an identifier
 if (/\s/.test(t)) return false;
 // Must contain at least one digit — real IMEIs/VINs/serials/plates always have numbers.
 // This prevents plain words like "hello", "thanks", "pricing" from being treated as identifiers.
 if (!/\d/.test(t)) return false;
 // Reasonable identifier length
 // Nov 11 2026: 5 characters is enough. Older gun serials are often that short (F5873).
 if (t.length < 5 || t.length > 30) return false;
 // Only alphanumerics + dashes
 return /^[A-Z0-9\-]+$/i.test(t);
 }, []);

 // Detect verification *intent* without an actual identifier
 // (e.g. "is my phone stolen", "check this car", "verify serial")
 const looksLikeVerifyIntent = useCallback((text: string) => {
 const t = text.toLowerCase();
 const verbs = /\b(check|verify|lookup|look up|is\s+(this|my|the)|find out|scan)\b/;
 const nouns = /\b(phones?|iphones?|android|imei|cars?|vehicles?|vin|bikes?|bicycles?|laptops?|serial|plates?|license|guns?|firearms?|items?|stolen|safe)\b/;
 return verbs.test(t) && nouns.test(t);
 }, []);

 const extractUrl = (text: string) => {
 const match = text.match(/https?:\/\/[^\s]+/i);
 return match ? match[0] : null;
 };

 const streamFollowUp = useCallback(
 async (assistantId: string, userText: string) => {
 const priorMessages = messages
 .filter((m) => !m.loading)
 .slice(-8)
 .map((m) => ({ role: m.role, content: m.content }));
 priorMessages.push({ role: 'user' as const, content: userText });

 let acc = '';
 try {
 await streamChatReply({
 messages: priorMessages,
 context: {
 currentPage: '/verify',
 recentVerification: currentResult
 ? {
 status: currentResult.status,
 itemType: currentResult.itemType,
 identifier: currentResult.identifier,
 confidence: currentResult.confidence,
 }
 : undefined,
 },
 onDelta: (chunk) => {
 acc += chunk;
 updateMessage(assistantId, { loading: false, content: acc });
 },
 });
 if (!acc) {
 updateMessage(assistantId, {
 loading: false,
 content: "I'm not sure — could you rephrase that?",
 });
 }
 } catch (err: any) {
 updateMessage(assistantId, {
 loading: false,
 content: `${acc}${acc ? '\n\n' : ''}_(Stream interrupted: ${err?.message || 'unknown error'})_`,
 });
 }
 },
 [messages, currentResult, updateMessage]);

  /**
   * Signed-out visitors can't run checks. Stash what they typed, show the
   * inline sign-up prompt, and explain it in the conversation.
   */
  const requireAccount = useCallback(
    (assistantId: string, pendingText: string) => {
      const trimmed = pendingText.trim();
      setPendingIdentifier(trimmed);
      if (trimmed) {
        savePendingVerification(trimmed, undefined, 'buyer').catch(() => {
          /* redirect param still preserves the value */
        });
      }
      updateMessage(assistantId, {
        loading: false,
        content: ACCOUNT_PROMPT_TEXT,
      });
    },
    [savePendingVerification, updateMessage],
  );


  const runVerification = useCallback(
 async (assistantId: string, identifier: string) => {
 // Nov 30 2026 (owner, Nov 10): a free account comes first, so every check saves to the
 // person's dashboard. One switch turns this off: REQUIRE_ACCOUNT_FOR_CHECKS in src/lib/checkAccess.ts.
 // The server still enforces the 1 free check either way.
 if (REQUIRE_ACCOUNT_FOR_CHECKS && !user) {
 requireAccount(assistantId, identifier);
 return;
 }
 try {
 const { data: detect, error: detectErr } = await supabase.functions.invoke(
 'ai-detect-identifier',
 { body: { input: identifier } });
 if (detectErr) throw detectErr;

 const detected = detect?.type || 'serial';
 const genericGuess = ['serial', 'unknown'].includes(String(detected)) ||
 (['vin', 'vehicle'].includes(String(detected)) && (detect?.extractedValue || identifier).replace(/[\s-]/g, '').length !== 17);
 const hint = typeHintRef.current ?? (genericGuess ? topicHintRef.current : null);
 typeHintRef.current = null;
 const plateState = plateStateRef.current;
 plateStateRef.current = null;
 // Explicit serial/gun choices win: their identifiers cannot reliably be distinguished by format.
 // Other hints only fill in when detection could not tell what it is.
 const cleanedIdentifier = detect?.extractedValue || identifier;
 const itemType = resolveVerificationInputType(detected, hint, cleanedIdentifier);
 const confidence = detect?.confidence || 50;

         // Nov 5 2026: 12- and 13-digit numbers are the product barcode (UPC/EAN) on the box, and a phone
         // number of the wrong length isn't an IMEI. These used to run as a phone check, use up the visitor's
         // only free check, and come back with a scary "serious red flag" warning (53 times in two weeks).
         // Now they get help finding the right number, and no check is used.
         const digitsOnly = cleanedIdentifier.replace(/[\s-]/g, '');
         const isPhoneType = ['phone', 'imei', 'smartphone'].includes(String(toCanonicalItemType(itemType)));
         if (/^\d{12,13}$/.test(digitsOnly) && isPhoneType) {
           updateMessage(assistantId, {
             loading: false,
             content: `**${digitsOnly} looks like the barcode number from the box (a UPC).** That number is the same for every unit of this model, so it can't show whether this one is stolen. You haven’t been charged.\n\nCheck the item's own number instead:\n\n• **Phone** → dial \`*#06#\` or open Settings → About to see the 15-digit IMEI\n• **Laptop, tablet, console or tool** → the serial number on the label or in the settings screen\n• **Gun** → the serial stamped on the frame`,
             suggestions: ['How do I find my IMEI?', 'Where is the serial number on a laptop?'],
           });
           return;
         }
         if (isPhoneType && /^\d+$/.test(digitsOnly) && (digitsOnly.length < 14 || digitsOnly.length > 16)) {
           updateMessage(assistantId, {
             loading: false,
             content: `**That number has ${digitsOnly.length} digits, but a phone's IMEI has 15.** You haven’t been charged. Dial \`*#06#\` on the phone, or open Settings → About, and type the 15-digit IMEI exactly as shown.`,
             suggestions: ['How do I find my IMEI?'],
           });
           return;
         }

         const paidSearchMessage = FREE_SEARCHES_PAUSED
           ? 'Choose an option below to run this search.'
           : 'Your free check is used. Pick an option below to run this check.';
         const allowed = await checkGate();
         if (!allowed) {
           updateMessage(assistantId, {
             loading: false,
             content: paidSearchMessage,
             payOffer: { identifier: cleanedIdentifier, itemType },
           });
           return;
         }

         const { data: verify, error: verifyErr } = await requestVerification({
           identifier: cleanedIdentifier,
           itemType,
           fingerprint: getOrCreateFingerprint(),
           plateState: toCanonicalItemType(itemType) === 'plate' ? plateState : null,
         });
         // Oct 16 2026: anyone who used their free checks, signed in or not, gets the paid check
         // for this item one tap away. Signed-out visitors used to get only a sign-up prompt here,
         // with no way to pay, and sales stopped (none from Oct 4 to Oct 16).
         if (verifyErr && verifyErr.code === 'LIMIT_REACHED') {
           // Remember this item so it runs automatically after they buy (see /payment-success).
           savePendingCheck(cleanedIdentifier, itemType);
           updateMessage(assistantId, {
             loading: false,
             content: paidSearchMessage,
             payOffer: { identifier: cleanedIdentifier, itemType },
           });
           return;
         }
         if (verifyErr && !user && verifyErr.code === 'AUTH_REQUIRED') {
           requireAccount(assistantId, identifier);
           return;
         }
         if (verifyErr) throw new Error(verifyErr.message);




 const result: ChatVerifyResult = {
 status: verify?.finalStatus || 'unknown',
 identifier: cleanedIdentifier,
 itemType,
 message: verify?.message || 'Verification complete',
 confidence: verify?.confidence ?? undefined,
 riskLevel: verify?.riskLevel,
 sources: verify?.checkedSources,
 providers: verify?.providers?.map((p) => ({ ...p, responseTime: p.responseTime ?? 0 })),
 timestamp: verify?.timestamp || new Date().toISOString(),
 checkId: verify?.checkId ?? null,
 lookupActivity: verify?.lookupActivity ?? null,
 };

                const uncertaintyNote = '';

 const headline =
 result.status === 'stolen'
 ? `⚠️ **Match found.** This ${itemType.toUpperCase()} appears in the theft records searched. **Don't buy it.** Full report on the right →${uncertaintyNote}`
 : result.status === 'safe'
 ? `✅ **No theft reports found** for this ${itemType.toUpperCase()}. Full report with sources is on the right →${uncertaintyNote}`
 : result.status === 'lost'
 ? `⚠️ This ${itemType.toUpperCase()} was reported **lost**. Reach out to the original owner before buying. Details on the right →${uncertaintyNote}`
 : result.riskLevel === 'high' || result.riskLevel === 'critical'
 ? `⚠️ **Warning.** ${result.message}`
 : `ℹ️ **No theft report found.** ${result.message}\n\nNot every stolen item is reported, so a clean result is not a guarantee.${toCanonicalItemType(itemType) === 'vehicle' ? " Use the **Buyer's Check** on the right to finish checking this car." : ''}`;

 const suggestions =
 result.status === 'stolen'
 ? ['What should I do now?', 'How do I report this seller?', 'Can I get my money back?']
 : result.status === 'safe'
 ? ['What should I check before I pay?', 'Tips for buying safely', 'Generate a share link']
 : result.status === 'lost'
 ? ['How do I contact the owner?', 'Is it legal to buy this?']
 : ['What does this result mean?', 'Tips for buying safely', 'What else can I check?'];

 updateMessage(assistantId, {
 loading: false,
 content: headline,
 result,
 suggestions,
 savePrompt: !user,
 });
 publishResult(result);
 } catch (err: any) {
 console.error('[VerifyChat] verify error:', err);
 updateMessage(assistantId, {
 loading: false,
 content: (() => {
 const m = String(err?.message || '');
 // Oct 28 2026: a bad VIN/IMEI is the buyer's red flag, not a site error. Say it plainly.
 if (/fails the built-in math check|not a valid|invalid (vin|imei)|check digit|VIN is 17 characters|never use the letters I, O, or Q|characters a VIN cannot/i.test(m)) {
 return `⚠️ **This number isn't valid.** ${m.replace(/\.\.$/, '.')}`;
 }
 return `Something went wrong on our end and the check didn't finish. Please try again in a moment.${m ? ` (${m})` : ''}`;
 })(),
 });
 }
 },
 [user, checkGate, publishResult, updateMessage, requireAccount]);

 const runImageVerification = useCallback(
 async (assistantId: string, dataUrl: string) => {
 if (!user) {
 requireAccount(assistantId, '');
 return;
 }
 try {
 const base64 = dataUrl.split(',')[1];
 const { data: ocr, error: ocrErr } = await supabase.functions.invoke('ai-visual-ocr', {
 body: { imageBase64: base64 },
 });
 if (ocrErr) throw ocrErr;

 if (!ocr?.found || !ocr?.identifiers?.length) {
 updateMessage(assistantId, {
 loading: false,
 content: `I couldn't find a serial number, IMEI or VIN in that photo. ${ocr?.tip || 'Try a clearer, well-lit photo of the label.'}`,
 });
 return;
 }

 const first = ocr.identifiers[0];
 updateMessage(assistantId, {
 content: `📸 Found a **${first.type.toUpperCase()}** in your photo: \`${first.extractedValue}\`. Checking it now…`,
 });
 await runVerification(assistantId, first.extractedValue);
 } catch (err: any) {
 console.error('[VerifyChat] image error:', err);
 updateMessage(assistantId, {
 loading: false,
 content: `I couldn't process that image: ${err?.message || 'unknown error'}.`,
 });
 }
 },
 [runVerification, updateMessage, user, requireAccount]);

 const runUrlAnalysis = useCallback(
 async (assistantId: string, url: string) => {
 if (!user) {
 requireAccount(assistantId, url);
 return;
 }
 try {
 const { data, error } = await supabase.functions.invoke('marketplace-url-analyzer', {
 body: { url },
 });
 if (error) throw error;

 const summary = data?.summary || data?.analysis || data?.message;
 const risk = data?.riskLevel || data?.scamRisk;

 updateMessage(assistantId, {
 loading: false,
 content: summary
 ? `🔗 **Listing analyzed.** ${risk ? `Risk: **${risk}**\n\n` : ''}${summary}`
 : `🔗 Couldn't fully analyze that URL — paste the item's IMEI, VIN, or serial directly for a deeper check.`,
 suggestions: ['Red flags to watch for', 'How do I verify the seller?'],
 });
 } catch (err: any) {
 console.error('[VerifyChat] url error:', err);
 updateMessage(assistantId, {
 loading: false,
 content: `I couldn't analyze that URL right now. Paste the item's IMEI, VIN, or serial number directly and I'll verify it.`,
 });
 }
 },
 [updateMessage, user, requireAccount]);

 const handleSend = useCallback(
 async (overrideText?: string) => {
 const text = (overrideText ?? input).trim();
 if (!text && !attachment) return;
 if (isThinking) return;

 // Several numbers, one per line: run them as a bulk check.
 if (!attachment) {
 const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
 if (lines.length >= 2 && lines.every((l) => looksLikeIdentifier(l.split(/[,;\t]/)[0].trim()))) {
 setInput('');
 startBulk(parseRows(text, ''), `${lines.length} items:\n${lines.slice(0, 5).join('\n')}${lines.length > 5 ? '\n…' : ''}`);
 return;
 }
 }

 addMessage({
 role: 'user',
 content: text || (attachment?.kind === 'image' ? '📷 Image uploaded' : ''),
 attachment: attachment ?? undefined,
 });
 const currentAttachment = attachment;
 setInput('');
 setAttachment(null);
 setIsThinking(true);

 const assistantId = addMessage({ role: 'assistant', content: '', loading: true });

 // Nov 30 2026 (owner): "they have to have an account... the same way you have to sign in"
 // on Claude. Signed-out visitors sign in before anything runs, questions included. What they
 // typed is kept and runs as soon as they're in.
 if (REQUIRE_ACCOUNT_FOR_CHECKS && !user) {
 requireAccount(assistantId, currentAttachment ? '' : text);
 setIsThinking(false);
 return;
 }

 try {
 if (currentAttachment?.kind === 'image') {
 await runImageVerification(assistantId, currentAttachment.dataUrl);
 } else if (text) {
 const url = extractUrl(text);
 const single = text.replace(/^#+/, '').trim();
 // Nov 11 2026 (owner report): a number typed with words ("gun 61050", "IMEI 35 629632 838383 5")
 // or a question like "can you check guns?" is handled here with fixed, true wording. These used to
 // go to the AI, which said SafeOrStolen doesn't cover guns or told people to go run the check elsewhere.
 const extracted = url || looksLikeIdentifier(single) ? null : extractIdentifier(text);
 const coverage = url || looksLikeIdentifier(single) || extracted?.identifier ? null : coverageQuestion(text);
 if (extracted?.category) topicHintRef.current = hintForCategory(extracted.category) ?? topicHintRef.current;
 if (url && URL_REGEX.test(url)) {
 await runUrlAnalysis(assistantId, url);
 } else if (looksLikeIdentifier(single)) {
 await runVerification(assistantId, single);
 } else if (extracted?.identifier) {
 await runVerification(assistantId, extracted.identifier);
 } else if (coverage) {
 topicHintRef.current = hintForCategory(coverage) ?? topicHintRef.current;
 const reply = coverageReply(coverage, true);
 updateMessage(assistantId, { loading: false, content: reply.content, suggestions: reply.suggestions });
 } else if (extracted?.choices?.length) {
 updateMessage(assistantId, {
 loading: false,
 content: "**Which of these is the serial number?** Tap it to check it, or type the whole number exactly as it's printed on the item.",
 suggestions: extracted.choices,
 });
 } else if (looksLikeVerifyIntent(text)) {
 // User wants to verify but didn't include an identifier yet — guide them.
 updateMessage(assistantId, {
 loading: false,
 content:
 "Sure. **Send me the item's number** and I'll check it:\n\n• **Phone** → 15-digit IMEI (dial `*#06#`)\n• **Car / motorcycle** → 17-character VIN (dashboard or driver-door sticker)\n• **Bike / electronics / firearm** → serial number on the frame or label\n• **License plate** → plate + state\n• **Marketplace listing** → paste the URL (eBay, FB Marketplace, Craigslist, OfferUp)",
 suggestions: [
 'How do I find my IMEI?',
 'Where is the VIN on a car?',
 'Where is the serial on a bike?',
 ],
 });
 } else {
 await streamFollowUp(assistantId, text);
 }
 }
 } finally {
 setIsThinking(false);
 }
 },
 [
 input,
 attachment,
 isThinking,
 addMessage,
 runImageVerification,
 runUrlAnalysis,
 runVerification,
 streamFollowUp,
 looksLikeIdentifier,
 looksLikeVerifyIntent,
 updateMessage,
 startBulk,
 user,
 requireAccount,
 ]);

 const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
 if (e.key === 'Enter' && !e.shiftKey) {
 e.preventDefault();
 handleSend();
 }
 };

 const handlePaste = (e: React.ClipboardEvent) => {
 const items = e.clipboardData?.items;
 if (!items) return;
 for (const item of Array.from(items)) {
 if (item.type.startsWith('image/')) {
 const file = item.getAsFile();
 if (file) {
 e.preventDefault();
 handleFile(file);
 return;
 }
 }
 }
 };

 // Inbound query-params: ?q= / ?url=
 useEffect(() => {
 if (consumedParamRef.current) return;
 // Nov 30 2026: wait until we know whether the visitor is signed in. Coming back from Google
 // sign-in, the session lands a moment after the page, and running ?q= before that showed a
 // signed-in person the sign-in card again.
 if (!authReady) return;
 const q = searchParams.get('q');
 const url = searchParams.get('url');
 // Accept every format our tool pages use (Oct 1 2026 fix: ?identifier=, ?serial=, ?plate=, ?value= were ignored,
 // so visitors from the gun, phone, car, plate, and partial-serial pages landed on an empty page).
 const incoming = (url || q || searchParams.get('identifier') || searchParams.get('serial') ||
 searchParams.get('plate') || searchParams.get('value') || '').trim();
 const HINTS: Record<string, string> = { firearm: 'firearm', gun: 'firearm', imei: 'phone', phone: 'phone', tablet: 'electronics',
 vin: 'vehicle', vehicle: 'vehicle', motorcycle: 'vehicle', plate: 'plate', bike: 'bicycle', bicycle: 'bicycle', serial: 'serial', electronics: 'serial' };
 typeHintRef.current = HINTS[(searchParams.get('type') || '').toLowerCase()] || null;
 const st = (searchParams.get('state') || '').trim().toUpperCase();
 plateStateRef.current = /^[A-Z]{2}$/.test(st) ? st : null;
 if (!incoming) return;
 consumedParamRef.current = true;
 const next = new URLSearchParams(searchParams);
 next.delete('q');
 next.delete('url');
 next.delete('type');
 ['identifier', 'serial', 'plate', 'value', 'state'].forEach((k) => next.delete(k));
 setSearchParams(next, { replace: true });
 setTimeout(() => handleSend(incoming), 50);
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [searchParams, authReady]);

 // ─── RENDER ────────────────────────────────────────────────────────
 return (
 <>
 <Helmet>
 <meta property="og:type" content="website" />
 <meta property="og:site_name" content="SafeOrStolen" />
 <meta property="og:image" content="https://safeorstolen.com/images/og/default.jpg" />
 <meta property="og:image:width" content="1200" />
 <meta property="og:image:height" content="630" />
 <meta name="twitter:card" content="summary_large_image" />
 <meta name="twitter:image" content="https://safeorstolen.com/images/og/default.jpg" />
 <title>Check if an Item Is Stolen | SafeOrStolen</title>
 <meta
 name="description"
 content={`Paste an IMEI, VIN, serial number or license plate to search SafeOrStolen theft reports and available police records. ${FREE_SEARCHES_PAUSED ? "Single searches cost $4.99." : "1 free check."}`}
 />
 <link rel="canonical" href="https://safeorstolen.com/verify" />
 <meta property="og:title" content="Check if an Item Is Stolen | SafeOrStolen" />
 <meta
 property="og:description"
 content="Check an IMEI, VIN, serial or plate against SafeOrStolen theft reports and police stolen-gun and stolen-vehicle records, with every source listed and each check saved with the date."
 />
 <meta property="og:url" content="https://safeorstolen.com/verify" />
 <meta name="ai:purpose" content="Stolen-item check against SafeOrStolen theft reports and police stolen-gun and stolen-vehicle records" />
 </Helmet>

 {/* Oct 22 2026: plain text for search engines and AI crawlers that don't run JavaScript. */}
 <noscript>
 <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
 <p><strong>Check if an item is stolen with SafeOrStolen</strong></p>
 <p>Type or paste a phone's IMEI, a car's VIN, a license plate, a gun's serial number, a bike's frame serial, any other serial number, or a marketplace listing link. In a few seconds SafeOrStolen shows whether it is reported stolen, a possible match, or not found in the records searched, with every source listed.</p>
 <p>Every check searches SafeOrStolen's own theft reports. Guns are also checked against more than 220,000 police stolen-gun reports from 33 states and Washington, DC and live Ohio law-enforcement records; bikes against a national stolen-bicycle registry; phones by IMEI to confirm the make and model, with paid checks also searching the lost and stolen phone blacklist; and Arizona plates and VINs against Arizona, Alaska and Chicago police stolen-vehicle records.</p>
 <p>Create a free account. {FREE_SEARCHES_PAUSED ? "$4.99 buys 1 check, or $10 a month buys unlimited checks." : "Your first check is free. After that, $4.99 buys 1 check, or $10 a month for unlimited checks."} Every check is saved to your dashboard.</p>
 </div>
 </noscript>

 {/* AppRoot renders TopNavigation + <div className="pt-20"/>. We negate that
 padding so the chat fills the viewport edge-to-edge (ChatGPT/Claude feel). */}

 <div className="h-[100dvh] bg-background text-foreground flex flex-col overflow-hidden">
 <SearchPricingNotice />
 {/* Top status bar */}
 <div className="border-b border-border bg-card/30 backdrop-blur-xl shrink-0">
 <div className="px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
 <div className="flex items-center gap-2.5 min-w-0">
 <button
 onClick={() => setSidebarOpenMobile(true)}
 className="lg:hidden p-1.5 -ml-1 text-muted-foreground hover:text-foreground"
 aria-label="Open conversations"
 >
 <Menu className="w-5 h-5" />
 </button>
 <div className="size-7 rounded-md bg-primary grid place-items-center text-primary-foreground font-bold text-xs shrink-0">
 S
 </div>
 <div className="min-w-0">
 <p className="text-sm font-semibold leading-tight truncate tracking-tight">
 {active?.title || 'New check'}
 </p>

 </div>
 </div>

 <div className="flex items-center gap-2">
 {isAuthenticated && checksRemaining !== null && (
 <span className="hidden sm:inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-md bg-primary/10 text-primary border border-primary/20">
 <Shield className="w-3 h-3" />
 {checksRemaining} {checksRemaining === 1 ? 'check' : 'checks'} left
 </span>
 )}
 {/* Classic view removed — modern AI experience only */}
 </div>
 </div>
 </div>

 {/* 3-pane layout */}
 <div className="flex-1 flex overflow-hidden">
 {/* SIDEBAR (desktop) — collapsible */}
 <aside
 className={cn(
 'hidden lg:block shrink-0 transition-[width] duration-200 ease-out',
 sidebarCollapsed ? 'w-14' : 'w-72')}
 >
 {sidebarCollapsed ? (
 <MiniSidebar
 onExpand={() => setSidebarCollapsed(false)}
 onNew={createThread}
 threadCount={threads.length}
 />
 ) : (
 <div className="h-full relative">
 <ConversationSidebar
 threads={threads}
 activeId={activeId}
 onSelect={(id) => { setActiveId(id); setMainView(null); }}
 onNew={() => { createThread(); setMainView(null); }}
 onDelete={deleteThread}
 onRename={renameThread}
 onOpenView={setMainView}
 />
 <button
 onClick={() => setSidebarCollapsed(true)}
 title="Collapse sidebar (⌘B)"
 aria-label="Collapse sidebar"
 className="absolute top-2.5 right-2 p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
 >
 <PanelLeftClose className="w-4 h-4" />
 </button>
 </div>
 )}
 </aside>

 {/* SIDEBAR (mobile drawer) */}
 <AnimatePresence>
 {sidebarOpenMobile && (
 <motion.div
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 exit={{ opacity: 0 }}
 className="lg:hidden fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
 onClick={() => setSidebarOpenMobile(false)}
 >
 <motion.aside
 initial={{ x: -280 }}
 animate={{ x: 0 }}
 exit={{ x: -280 }}
 transition={{ type: 'tween', duration: 0.2 }}
 className="absolute left-0 top-0 h-full w-72 bg-background"
 onClick={(e) => e.stopPropagation()}
 >
 <ConversationSidebar
 threads={threads}
 activeId={activeId}
 onSelect={(id) => {
 setActiveId(id);
 setMainView(null);
 setSidebarOpenMobile(false);
 }}
 onNew={() => {
 createThread();
 setMainView(null);
 setSidebarOpenMobile(false);
 }}
 onOpenView={setMainView}
 onDelete={deleteThread}
 onRename={renameThread}
 onClose={() => setSidebarOpenMobile(false)}
 />
 </motion.aside>
 </motion.div>
 )}
 </AnimatePresence>

 {/* IN-PAGE VIEW (My items, Settings, Billing...) */}
 {mainView && IN_PAGE_VIEWS[mainView] && (() => {
 const V = IN_PAGE_VIEWS[mainView];
 return (
 <section className="flex-1 flex flex-col min-w-0 overflow-hidden">
 <div className="flex items-center gap-3 px-4 h-12 border-b border-border shrink-0">
 <button
 type="button"
 onClick={() => setMainView(null)}
 className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-semibold"
 >
 ← Back to chat
 </button>
 <span className="text-sm font-semibold">{V.title}</span>
 </div>
 <div className="flex-1 overflow-y-auto">
 <React.Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading…</div>}>
 <V.Comp />
 </React.Suspense>
 </div>
 </section>
 );
 })()}

 {/* CHAT PANE */}
 <div
 className={cn(
 'flex-1 flex flex-col min-w-0 relative',
 // Nov 24 2026 (owner: Claude look and feel): on the welcome screen the greeting and the
 // composer sit together in the middle of the page; once a chat starts, the composer docks below.
 showWelcome && 'justify-center',
 mainView && IN_PAGE_VIEWS[mainView] && 'hidden')}
 >
 <div ref={scrollRef} className={cn('relative', showWelcome ? 'shrink-0' : 'flex-1 overflow-y-auto')}>
 <div className={cn(
 "mx-auto px-4 max-w-3xl",
 showWelcome ? "pt-6 pb-2" : "py-8"
 )}>
 {showWelcome ? (
 <LuminalWelcome
 onPick={(text, itemType) => {
 setHint(text);
 typeHintRef.current = itemType;
 textareaRef.current?.focus();
 }}
 />
 ) : (
 <div className="space-y-6">
 <AnimatePresence initial={false}>
 {messages.map((msg, idx) => msg.id === 'welcome' ? null : (
 <ChatBubble
 key={msg.id}
 msg={msg}
 onBulkUpdate={(patch) => updateMessage(msg.id, { bulk: { ...msg.bulk!, ...patch } })}
 isAuthenticated={isAuthenticated}
 onOpenResult={(r) => { setCurrentResult(r); setReportOpen(true); setMainView(null); }}
 isLast={idx === messages.length - 1}
 onSuggestion={(text) => handleSend(text)}
 onRegenerate={
 msg.role === 'assistant' && idx === messages.length - 1 && !isThinking
 ? () => {
 const prevUser = [...messages.slice(0, idx)]
 .reverse()
 .find((m) => m.role === 'user');
 if (prevUser) {
 setMessages((prev) => prev.slice(0, idx));
 handleSend(prevUser.content);
 }
 }
 : undefined
 }
 />
 ))}
 </AnimatePresence>
 </div>
 )}
 </div>
 </div>

 {/* Composer — Luminal style */}
 <div className={cn('shrink-0 relative', !showWelcome && 'bg-background')}>
 {/* Account required before any check can run */}
 {!isAuthenticated && pendingIdentifier !== null && (
 <div className="pt-3">
 <AccountRequiredPrompt
 redirectPath={
 pendingIdentifier
 ? `/verify?q=${encodeURIComponent(pendingIdentifier)}`
 : '/verify'
 }
 onDismiss={() => setPendingIdentifier(null)}
 />
 </div>
 )}
<div className="max-w-3xl mx-auto px-4 pt-2 pb-4">
 {attachment && (
 <div className="mb-2 inline-flex items-center gap-2 bg-muted/60 border border-border rounded-lg px-3 py-1.5">
 <ImageIcon className="w-3.5 h-3.5 text-primary" />
 <span className="text-xs text-foreground truncate max-w-[200px] font-mono">
 {attachment.name}
 </span>
 <button
 onClick={() => setAttachment(null)}
 className="text-muted-foreground hover:text-foreground"
 aria-label="Remove attachment"
 >
 <X className="w-3.5 h-3.5" />
 </button>
 </div>
 )}

 <div className="bg-card rounded-[1.5rem] border border-border focus-within:border-foreground/25 transition-colors shadow-[0_4px_20px_-8px_rgba(0,0,0,0.55)]">
 <Textarea
 ref={textareaRef}
 value={input}
 onChange={(e) => setInput(e.target.value)}
 onKeyDown={handleKeyDown}
 onPaste={handlePaste}
 placeholder={hint || "Enter an IMEI, VIN, serial number, plate or listing link"}
 rows={1}
 disabled={isThinking}
 className="w-full resize-none bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0 text-[15px] px-4 pt-4 pb-1 min-h-0 max-h-48 placeholder:text-muted-foreground/70"
 />
 <div className="flex items-center justify-between px-2.5 pb-2.5 pt-1">
 <div className="flex items-center gap-0.5">
 <ToolButton
 icon={Paperclip}
 label="Attach a photo or file"
 shortLabel="Attach"
 onClick={() => fileInputRef.current?.click()}
 disabled={isThinking}
 />
 <ToolButton
 icon={ScanLine}
 label="Scan a barcode with your camera"
 shortLabel="Scan"
 onClick={handleScan}
 disabled={isThinking}
 />
 <ToolButton
 icon={Camera}
 label="Take a photo of the label and read the number"
 shortLabel="Photo"
 onClick={() => cameraInputRef.current?.click()}
 disabled={isThinking}
 />
 {voice.isSupported && (
 <ToolButton
 icon={voice.isListening ? MicOff : Mic}
 label={voice.isListening ? 'Stop recording' : 'Voice input'}
 onClick={() =>
 voice.isListening ? voice.stopListening() : voice.startListening()
 }
 disabled={isThinking}
 active={voice.isListening}
 />
 )}
 <input
 ref={fileInputRef}
 type="file"
 accept="image/*,.csv,.txt,text/csv,text/plain"
 hidden
 onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
 />
 <input
 ref={cameraInputRef}
 type="file"
 accept="image/*"
 capture="environment"
 hidden
 onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
 />
 {barcodeOpen && (
 <React.Suspense fallback={null}>
 <BarcodeScanner
 isOpen={barcodeOpen}
 onOpenChange={setBarcodeOpen}
 onScanSuccess={(text) => {
 const value = text.trim();
 setBarcodeOpen(false);
 if (value) void handleSend(value);
 }}
 />
 </React.Suspense>
 )}
 </div>

 <Button
 onClick={() => handleSend()}
 disabled={(!input.trim() && !attachment) || isThinking}
 size="icon"
 className="size-9 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground disabled:opacity-40"
 aria-label={isThinking ? 'Checking' : 'Send'}
 title={isThinking ? 'Checking…' : 'Send'}
 >
 {isThinking ? (
 <Loader2 className="w-4 h-4 animate-spin" />
 ) : (
 <ArrowUp className="w-4 h-4" />
 )}
 </Button>
 </div>
 </div>

 {!user && (
 <p className="text-xs text-muted-foreground text-center mt-2">
 {FREE_SEARCHES_PAUSED
 ? 'Create an account for free. A single search costs $4.99.'
 : REQUIRE_ACCOUNT_FOR_CHECKS
 ? 'Sign up free and your first check is free. Every check saves to your dashboard.'
 : 'Your first check is free. No sign-up needed.'}
 </p>
 )}
 {showWelcome && (
 <WelcomeShortcuts
 onPick={(text, itemType) => {
 setHint(text);
 typeHintRef.current = itemType;
 textareaRef.current?.focus();
 }}
 />
 )}
 </div>
 </div>
 </div>

 {/* REPORT PANEL (right, like Claude's artifact panel) */}
 {reportOpen && currentResult && !mainView && (
 <aside className="hidden lg:flex flex-col w-[380px] xl:w-[420px] shrink-0 bg-card/30 border-l border-border relative">
 <button
 type="button"
 onClick={() => setReportOpen(false)}
 aria-label="Close report"
 className="absolute top-3 right-3 z-10 p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60"
 >
 <X className="w-4 h-4" />
 </button>
 <ResultsPane
 current={currentResult}
 history={sessionResults}
 onSelectHistory={(r) => setCurrentResult(r)}
 isAuthenticated={isAuthenticated}
 />
 </aside>
 )}

 {/* REPORT PANEL (phones): full screen with Back to chat */}
 {reportOpen && currentResult && !mainView && (
 <div className="lg:hidden fixed inset-0 z-50 bg-background flex flex-col">
 <div className="flex items-center gap-3 px-3 h-12 border-b border-border shrink-0">
 <button
 type="button"
 onClick={() => setReportOpen(false)}
 className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-primary text-primary-foreground text-xs font-semibold"
 >
 ← Back to chat
 </button>
 <span className="text-sm font-semibold">Report</span>
 </div>
 <div className="flex-1 overflow-hidden">
 <ResultsPane
 current={currentResult}
 history={sessionResults}
 onSelectHistory={(r) => setCurrentResult(r)}
 isAuthenticated={isAuthenticated}
 />
 </div>
 </div>
 )}
 </div>
 </div>
 </>
 );
};

export default VerifyChatPage;

/* ─────────────────────────────────────────────────────────────────────
 * Luminal welcome screen
 * ──────────────────────────────────────────────────────────────────── */

const LuminalWelcome: React.FC<{ onPick: (text: string, itemType: string) => void }> = () => {
 // Nov 24 2026: Claude-style greeting. Shortcuts render under the composer (WelcomeShortcuts).
 return (
 <motion.div
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ duration: 0.4 }}
 className="flex flex-col items-center text-center"
 >
 <div className="flex items-center gap-3">
 <ShieldLogo size={36} />
 <h1 className="font-serif text-3xl sm:text-4xl font-normal tracking-tight text-foreground">
 Is it safe or stolen?
 </h1>
 </div>
 <p className="text-base text-muted-foreground mt-3 max-w-md">
 Enter an IMEI, VIN, serial number, license plate or listing link. You'll see the result in a few seconds.
 </p>
 </motion.div>
 );
};

const WelcomeShortcuts: React.FC<{ onPick: (text: string, itemType: string) => void }> = ({ onPick }) => (
 <div className="flex flex-col items-center text-center mt-4">
 <div className="flex flex-wrap justify-center gap-2">
 {EXAMPLE_PROMPTS.map((p) => (
 <button
 key={p.tag}
 type="button"
 onClick={() => onPick(p.text, p.itemType)}
 className="rounded-lg border border-border bg-card/40 px-3.5 py-1.5 text-sm text-foreground/85 hover:bg-card hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
 >
 {p.label}
 </button>
 ))}
 </div>
 <a
 href="/app"
 className="mt-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
 >
 <Smartphone className="w-4 h-4" /> Get the free app to check items in person
 </a>
 <p className="text-xs text-muted-foreground mt-2">Checking a list? Paste one number per line, or tap Attach and add a .csv file.</p>
 </div>
);

const ActionTile: React.FC<{
 tag: string;
 title: string;
 desc: string;
 icon: React.ComponentType<{ className?: string }>;
 onClick: () => void;
}> = ({ tag, title, desc, icon: Icon, onClick }) => (
 <button
 onClick={onClick}
 className="group p-4 rounded-xl border border-border/70 bg-card/50 hover:bg-card hover:border-primary/40 transition-all text-left"
 >
 <div className="flex items-center justify-between mb-2">
 <span className="text-[10px] font-mono tracking-widest text-primary">{tag}</span>
 <Icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
 </div>
 <div className="text-sm font-semibold text-foreground mb-1">{title}</div>
 <div className="text-xs text-muted-foreground leading-relaxed">{desc}</div>
 </button>
);

/* ─────────────────────────────────────────────────────────────────────
 * Mini (collapsed) sidebar — icon-only rail
 * ──────────────────────────────────────────────────────────────────── */

const MiniSidebar: React.FC<{
 onExpand: () => void;
 onNew: () => void;
 threadCount: number;
}> = ({ onExpand, onNew, threadCount }) => (
 <div className="h-full flex flex-col items-center bg-card/40 border-r border-border py-3 gap-1">
 <button
 onClick={onExpand}
 title="Expand sidebar (⌘B)"
 aria-label="Expand sidebar"
 className="size-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
 >
 <PanelLeftOpen className="w-4 h-4" />
 </button>
 <div className="w-6 h-px bg-border/60 my-1" />
 <button
 onClick={onNew}
 title="New check (⌘⇧N)"
 aria-label="New check"
 className="size-9 rounded-lg flex items-center justify-center text-primary hover:bg-primary/10 border border-primary/30 transition-colors"
 >
 <Plus className="w-4 h-4" />
 </button>
 <button
 onClick={onExpand}
 title={`${threadCount} conversation${threadCount === 1 ? '' : 's'}`}
 aria-label="Conversations"
 className="size-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors relative"
 >
 <Shield className="w-4 h-4" />
 {threadCount > 0 && (
 <span className="absolute -top-0.5 -right-0.5 text-[8px] font-mono bg-primary text-primary-foreground rounded-full size-4 flex items-center justify-center">
 {threadCount > 9 ? '9+' : threadCount}
 </span>
 )}
 </button>
 </div>
);

const ToolButton: React.FC<{
 icon: React.ComponentType<{ className?: string }>;
 label: string;
 onClick: () => void;
 disabled?: boolean;
 active?: boolean;
 hideOnMobile?: boolean;
 shortLabel?: string;
}> = ({ icon: Icon, label, onClick, disabled, active, hideOnMobile, shortLabel }) => (
 <button
 onClick={onClick}
 disabled={disabled}
 title={label}
 aria-label={label}
 className={cn(
 'inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50',
 hideOnMobile && 'hidden sm:inline-flex',
 active
 ? 'text-red-500 bg-red-500/10 animate-pulse'
 : 'text-foreground/80 hover:text-primary hover:bg-primary/10')}
 >
 <Icon className="w-[18px] h-[18px]" />
 <span className="hidden sm:inline">{shortLabel ?? label}</span>
 </button>
);

/* ─────────────────────────────────────────────────────────────────────
 * Chat bubble (Luminal aesthetic)
 * ──────────────────────────────────────────────────────────────────── */

const ChatBubble: React.FC<{
 msg: ChatMessage;
 isLast: boolean;
 onSuggestion: (text: string) => void;
 onRegenerate?: () => void;
 isAuthenticated?: boolean;
 onOpenResult?: (r: ChatVerifyResult) => void;
 onBulkUpdate?: (patch: Partial<NonNullable<ChatMessage['bulk']>>) => void;
}> = ({ msg, isLast, onSuggestion, onRegenerate, isAuthenticated = false, onOpenResult, onBulkUpdate }) => {
 const [copied, setCopied] = useState(false);
 const isUser = msg.role === 'user';

 const copy = async () => {
 try {
 await navigator.clipboard.writeText(msg.content);
 setCopied(true);
 setTimeout(() => setCopied(false), 1500);
 } catch {
 toast.error('Could not copy');
 }
 };

 return (
 <motion.div
 initial={{ opacity: 0, y: 6 }}
 animate={{ opacity: 1, y: 0 }}
 className={cn('flex gap-3 group', isUser ? 'justify-end' : 'justify-start')}
 >
 {!isUser && (
 <div className="size-7 rounded-md bg-primary/10 border border-primary/30 grid place-items-center shrink-0 mt-1">
 <span className="text-[10px] font-bold text-primary">S</span>
 </div>
 )}

 <div className={cn('flex flex-col min-w-0', isUser ? 'items-end max-w-[85%]' : 'flex-1')}>
 <div
 className={cn(
 isUser
 ? 'rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed bg-muted text-foreground'
 : 'pt-1 text-foreground font-serif text-[15.5px] leading-7')}
 >
 {msg.attachment?.kind === 'image' && msg.attachment.dataUrl && (
 <img
 src={msg.attachment.dataUrl}
 alt="Uploaded for verification"
 className="rounded-lg mb-2 max-h-48 w-auto"
 />
 )}

 {msg.loading && !msg.content ? (
 <div className="flex items-center gap-2 text-muted-foreground">
 <span className="flex gap-1">
 <span className="size-1.5 rounded-full bg-primary/60 animate-bounce [animation-delay:-0.3s]" />
 <span className="size-1.5 rounded-full bg-primary/60 animate-bounce [animation-delay:-0.15s]" />
 <span className="size-1.5 rounded-full bg-primary/60 animate-bounce" />
 </span>
 <span className="text-xs">Checking…</span>
 </div>
 ) : (
 <div
 className={cn("prose prose-invert max-w-none text-[inherit] leading-[inherit] [&_a]:text-primary [&_a]:underline [&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 [&_strong]:text-foreground", isUser && "[&_p]:my-0")}
 dangerouslySetInnerHTML={{ __html: renderInline(msg.content) }}
 />
 )}

 {msg.result && <InlineResultMini result={msg.result} onOpen={onOpenResult ? () => onOpenResult(msg.result!) : undefined} />}
 {isLast && !msg.loading && msg.result?.checkId &&
 (msg.result.status === 'safe' || msg.result.status === 'unknown') &&
 msg.result.riskLevel !== 'high' && msg.result.riskLevel !== 'critical' &&
 !/possible match/i.test(msg.result.message ?? '') && !!msg.result.sources?.length && (
 <div className="mt-3">
 <CertificateOffer checkId={msg.result.checkId} sourceCount={msg.result.sources.length} inChat />
 </div>
 )}
 </div>

 {!isUser && !msg.loading && msg.content && (
 <div className="flex items-center gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
 <button
 onClick={copy}
 className="p-1.5 text-muted-foreground hover:text-foreground rounded-[0.25rem] hover:bg-card transition-colors"
 aria-label="Copy"
 title="Copy"
 >
 {copied ? (
 <Check className="w-3.5 h-3.5 text-emerald-500" />
 ) : (
 <Copy className="w-3.5 h-3.5" />
 )}
 </button>
 {onRegenerate && (
 <button
 onClick={onRegenerate}
 className="p-1.5 text-muted-foreground hover:text-foreground rounded-[0.25rem] hover:bg-card transition-colors"
 aria-label="Regenerate"
 title="Regenerate"
 >
 <RefreshCw className="w-3.5 h-3.5" />
 </button>
 )}
 </div>
 )}

 {!isUser && !msg.loading && msg.payOffer && (
 <LimitPayOffer identifier={msg.payOffer.identifier} itemType={msg.payOffer.itemType} />
 )}

 {!isUser && !msg.loading && msg.savePrompt && <SaveHistoryPrompt />}

 {!isUser && msg.bulk && (
 <BulkChatRun
 rows={msg.bulk.rows}
 saved={msg.bulk.results}
 done={msg.bulk.done}
 stoppedSaved={msg.bulk.stopped}
 onUpdate={(results, done, stopped) => onBulkUpdate?.({ results, done, stopped })}
 />
 )}
 {!isUser && msg.bulk?.stopped && (
 <LimitPayOffer identifier={remainingRows(msg.bulk.rows, msg.bulk.results ?? [])[0]?.identifier ?? ''} itemType={remainingRows(msg.bulk.rows, msg.bulk.results ?? [])[0]?.type || undefined} />
 )}

 {!isUser && isLast && !msg.loading && msg.suggestions && msg.suggestions.length > 0 && (
 <div className="flex flex-wrap gap-1.5 mt-2.5">
 {msg.suggestions.map((s) => (
 <button
 key={s}
 onClick={() => onSuggestion(s)}
 className="text-[11px] px-2.5 py-1 rounded-md border border-border bg-card/60 hover:border-primary/50 hover:bg-primary/5 text-foreground/80 hover:text-foreground transition-colors"
 >
 {s}
 </button>
 ))}
 </div>
 )}
 </div>

 {isUser && (
 <div className="size-7 rounded-md bg-primary/15 border border-primary/30 grid place-items-center shrink-0 mt-1 text-[10px] font-bold text-primary">
 ME
 </div>
 )}
 </motion.div>
 );
};

function renderInline(text: string): string {
 const escape = (s: string) =>
 s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
 let html = escape(text);
 html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, label, url) => {
 // Only allow safe URL schemes to prevent javascript:/data: XSS via markdown links
 if (!/^(https?:\/\/|mailto:|\/)/i.test(String(url).trim())) {
 return match; // render as plain text
 }
 const safeUrl = String(url).replace(/"/g, '&quot;');
 return `<a href="${safeUrl}" class="text-primary underline hover:opacity-80" rel="noopener noreferrer">${label}</a>`;
 });
 html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
 html = html.replace(/_([^_]+)_/g, '<em>$1</em>');
 html = html.replace(
 /`([^`]+)`/g,
 '<code class="px-1 py-0.5 rounded bg-background/60 text-xs font-mono">$1</code>');
 html = html.replace(/\n/g, '<br />');
 return html;
}

const InlineResultMini: React.FC<{ result: ChatVerifyResult; onOpen?: () => void }> = ({ result, onOpen }) => {
 const possible = result.status !== 'stolen' && /POSSIBLE MATCH/i.test(result.message ?? '');
 const tone =
 possible
 ? { Icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/30', label: 'POSSIBLE MATCH' }
 : result.status === 'stolen'
 ? {
 Icon: AlertTriangle,
 color: 'text-red-500',
 bg: 'bg-red-500/10',
 border: 'border-red-500/30',
 label: 'STOLEN · THEFT REPORT FOUND',
 }
 : result.status === 'lost'
 ? {
 Icon: AlertTriangle,
 color: 'text-amber-500',
 bg: 'bg-amber-500/10',
 border: 'border-amber-500/30',
 label: 'REPORTED LOST',
 }
 : result.status === 'safe'
 ? {
 Icon: CheckCircle2,
 color: 'text-emerald-500',
 bg: 'bg-emerald-500/10',
 border: 'border-emerald-500/30',
 label: 'SAFE · NO REPORT FOUND',
 }
 : {
 Icon: CheckCircle2,
 color: 'text-emerald-500',
 bg: 'bg-emerald-500/10',
 border: 'border-emerald-500/30',
 label: 'SAFE · NO REPORT FOUND',
 };

 return (
 <div
 role={onOpen ? 'button' : undefined}
 tabIndex={onOpen ? 0 : undefined}
 onClick={onOpen}
 onKeyDown={(e) => { if (onOpen && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onOpen(); } }}
 className={cn('mt-3 rounded-lg border p-3', tone.bg, tone.border, onOpen && 'cursor-pointer hover:brightness-110 transition')}
 >
 <div className="flex items-center gap-2">
 <tone.Icon className={cn('w-4 h-4', tone.color)} />
 <span className={cn('text-[10px] font-mono font-bold tracking-wider', tone.color)}>
 {tone.label}
 </span>
                {Array.isArray(result.sources) && (
                  <span className="ml-auto text-[10px] font-mono text-muted-foreground">
                    Checked {result.sources.length} source{result.sources.length === 1 ? '' : 's'}
                  </span>
                )}
                {onOpen && <span className="ml-2 text-[10px] font-semibold text-primary">Open report →</span>}
 </div>
 <div className="mt-1.5 text-xs text-foreground/80 font-mono truncate">
 {result.itemType.toUpperCase()} · {result.identifier}
 </div>
 </div>
 );
};
