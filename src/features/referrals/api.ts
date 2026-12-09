import { supabase } from '@/integrations/supabase/client';

// Nov 30 2026: "Give a certificate, get a certificate". The database functions live in
// supabase/migrations/20261130150000_referral_certificate_credits.sql.

const PENDING_KEY = 'sos_pending_invite_code';
export const INVITE_BASE = 'https://safeorstolen.com/invite/';

// The generated Supabase types don't list these functions yet, so call them untyped.
const rpc = (fn: string, args?: Record<string, unknown>) =>
  (supabase.rpc as unknown as (f: string, a?: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }>)(fn, args);

export type ClaimResult =
  | 'ok' | 'not_signed_in' | 'unknown_code' | 'own_code' | 'not_new' | 'email_not_confirmed' | 'already_claimed';
export type RedeemResult = 'ok' | 'not_signed_in' | 'not_found' | 'not_yours' | 'already_issued' | 'no_credit';

export function normalizeInviteCode(raw: string | null | undefined): string | null {
  const code = (raw || '').trim().toUpperCase();
  return /^[A-Z0-9]{6,12}$/.test(code) ? code : null;
}

export function rememberInviteCode(code: string) {
  try {
    localStorage.setItem(PENDING_KEY, code);
  } catch {
    /* private mode */
  }
}

export function pendingInviteCode(): string | null {
  try {
    return normalizeInviteCode(localStorage.getItem(PENDING_KEY));
  } catch {
    return null;
  }
}

export function forgetInviteCode() {
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch {
    /* private mode */
  }
}

export async function getMyInviteCode(): Promise<string> {
  const { data, error } = await rpc('get_my_referral_code');
  if (error) throw new Error(error.message);
  return String(data);
}

export interface ReferralSummary {
  code: string | null;
  friendsJoined: number;
  credits: number;
}

export async function getMyReferralSummary(): Promise<ReferralSummary> {
  const { data, error } = await rpc('get_my_referral_summary');
  if (error) throw new Error(error.message);
  const row = (Array.isArray(data) ? data[0] : data) as { code?: string | null; friends_joined?: number; credits?: number } | undefined;
  return { code: row?.code ?? null, friendsJoined: row?.friends_joined ?? 0, credits: row?.credits ?? 0 };
}

export async function claimInvite(code: string): Promise<ClaimResult> {
  const { data, error } = await rpc('claim_referral', { p_code: code });
  if (error) throw new Error(error.message);
  return String(data) as ClaimResult;
}

/**
 * Claims a remembered invite code for the signed-in member, once. Keeps the code only when the
 * member still has to confirm their email; every other answer is final.
 */
export async function claimPendingInvite(): Promise<ClaimResult | null> {
  const code = pendingInviteCode();
  if (!code) return null;
  try {
    const result = await claimInvite(code);
    if (result !== 'email_not_confirmed' && result !== 'not_signed_in') forgetInviteCode();
    return result;
  } catch {
    return null;
  }
}

export async function redeemCertificateCredit(proofId: string): Promise<RedeemResult> {
  const { data, error } = await rpc('redeem_certificate_credit', { p_proof_id: proofId });
  if (error) throw new Error(error.message);
  return String(data) as RedeemResult;
}
