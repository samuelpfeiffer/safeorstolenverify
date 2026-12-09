-- Nov 30 2026: "Give a certificate, get a certificate".
-- When a friend signs up with your invite link (safeorstolen.com/invite/<code>), you both get one free
-- verification certificate (normally $4.99). Certificates cost SafeOrStolen nothing to issue, so this is a
-- free reward. It never adds checks: the one-free-check-per-person rule (Nov 21 2026) is unchanged.
-- Limits: the friend's account must be new (7 days or less) with a confirmed email, each person can be
-- referred once, nobody can use their own code, and a referrer earns from at most 25 friends.
-- Everything goes through the functions below; the tables have no write policies for users.

CREATE TABLE IF NOT EXISTS public.referral_codes (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  code text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.referrals (
  referred_user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  referrer_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  referrer_rewarded boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_referrals_referrer ON public.referrals (referrer_user_id);

CREATE TABLE IF NOT EXISTS public.certificate_credits (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  balance integer NOT NULL DEFAULT 0 CHECK (balance >= 0),
  earned_total integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.certificate_credit_uses (
  proof_id text PRIMARY KEY REFERENCES public.proof_records(id),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  used_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.referral_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificate_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificate_credit_uses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Members read their own referral code" ON public.referral_codes
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Members read their own certificate credits" ON public.certificate_credits
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY "Members read their own credit uses" ON public.certificate_credit_uses
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

GRANT SELECT ON public.referral_codes, public.certificate_credits, public.certificate_credit_uses TO authenticated;
GRANT ALL ON public.referral_codes, public.referrals, public.certificate_credits, public.certificate_credit_uses TO service_role;

-- Adds one certificate credit for a member.
CREATE OR REPLACE FUNCTION public.add_certificate_credit(p_user uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  INSERT INTO public.certificate_credits (user_id, balance, earned_total)
  VALUES (p_user, 1, 1)
  ON CONFLICT (user_id) DO UPDATE
    SET balance = public.certificate_credits.balance + 1,
        earned_total = public.certificate_credits.earned_total + 1,
        updated_at = now();
$$;
REVOKE ALL ON FUNCTION public.add_certificate_credit(uuid) FROM PUBLIC, anon, authenticated;

-- The signed-in member's invite code, made on first use.
CREATE OR REPLACE FUNCTION public.get_my_referral_code()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'extensions'
AS $$
DECLARE
  uid uuid := auth.uid();
  v_code text;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'sign in first';
  END IF;
  SELECT code INTO v_code FROM public.referral_codes WHERE user_id = uid;
  IF v_code IS NOT NULL THEN
    RETURN v_code;
  END IF;
  FOR i IN 1..10 LOOP
    v_code := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
    BEGIN
      INSERT INTO public.referral_codes (user_id, code) VALUES (uid, v_code);
      RETURN v_code;
    EXCEPTION WHEN unique_violation THEN
      SELECT code INTO v_code FROM public.referral_codes WHERE user_id = uid;
      IF v_code IS NOT NULL THEN
        RETURN v_code;
      END IF;
    END;
  END LOOP;
  RAISE EXCEPTION 'could not make an invite code';
END;
$$;

-- Called by a newly signed-up member who arrived through an invite link.
-- Returns: ok, not_signed_in, unknown_code, own_code, not_new, email_not_confirmed, already_claimed.
CREATE OR REPLACE FUNCTION public.claim_referral(p_code text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  uid uuid := auth.uid();
  v_referrer uuid;
  v_created timestamptz;
  v_confirmed timestamptz;
  v_rewarded integer;
BEGIN
  IF uid IS NULL THEN
    RETURN 'not_signed_in';
  END IF;
  SELECT user_id INTO v_referrer FROM public.referral_codes WHERE code = upper(trim(coalesce(p_code, '')));
  IF v_referrer IS NULL THEN
    RETURN 'unknown_code';
  END IF;
  IF v_referrer = uid THEN
    RETURN 'own_code';
  END IF;
  SELECT created_at, email_confirmed_at INTO v_created, v_confirmed FROM auth.users WHERE id = uid;
  IF v_created < now() - interval '7 days' THEN
    RETURN 'not_new';
  END IF;
  IF v_confirmed IS NULL THEN
    RETURN 'email_not_confirmed';
  END IF;

  INSERT INTO public.referrals (referred_user_id, referrer_user_id)
  VALUES (uid, v_referrer)
  ON CONFLICT (referred_user_id) DO NOTHING;
  IF NOT FOUND THEN
    RETURN 'already_claimed';
  END IF;

  -- The new member's free certificate.
  PERFORM public.add_certificate_credit(uid);

  -- The friend who invited them, for up to 25 friends.
  SELECT count(*) INTO v_rewarded FROM public.referrals WHERE referrer_user_id = v_referrer AND referrer_rewarded;
  IF v_rewarded < 25 THEN
    PERFORM public.add_certificate_credit(v_referrer);
    UPDATE public.referrals SET referrer_rewarded = true WHERE referred_user_id = uid;
  END IF;
  RETURN 'ok';
END;
$$;

-- Uses one credit to issue the certificate for one of the member's own, not-yet-issued records.
-- Returns: ok, not_signed_in, not_found, not_yours, already_issued, no_credit.
CREATE OR REPLACE FUNCTION public.redeem_certificate_credit(p_proof_id text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  uid uuid := auth.uid();
  v_id text := upper(trim(coalesce(p_proof_id, '')));
  v_owner uuid;
  v_paid timestamptz;
BEGIN
  IF uid IS NULL THEN
    RETURN 'not_signed_in';
  END IF;
  SELECT user_id, paid_at INTO v_owner, v_paid
  FROM public.proof_records WHERE id = v_id AND deleted_at IS NULL
  FOR UPDATE;
  IF NOT FOUND THEN
    RETURN 'not_found';
  END IF;
  IF v_owner IS DISTINCT FROM uid THEN
    RETURN 'not_yours';
  END IF;
  IF v_paid IS NOT NULL THEN
    RETURN 'already_issued';
  END IF;
  UPDATE public.certificate_credits SET balance = balance - 1, updated_at = now()
  WHERE user_id = uid AND balance > 0;
  IF NOT FOUND THEN
    RETURN 'no_credit';
  END IF;
  UPDATE public.proof_records SET paid_at = now() WHERE id = v_id AND paid_at IS NULL;
  INSERT INTO public.certificate_credit_uses (proof_id, user_id) VALUES (v_id, uid);
  RETURN 'ok';
END;
$$;

-- What the dashboard shows: invite code, friends who joined, free certificates left.
CREATE OR REPLACE FUNCTION public.get_my_referral_summary()
RETURNS TABLE (code text, friends_joined integer, credits integer)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT
    (SELECT rc.code FROM public.referral_codes rc WHERE rc.user_id = auth.uid()),
    (SELECT count(*)::integer FROM public.referrals r WHERE r.referrer_user_id = auth.uid()),
    coalesce((SELECT cc.balance FROM public.certificate_credits cc WHERE cc.user_id = auth.uid()), 0);
$$;

REVOKE ALL ON FUNCTION public.get_my_referral_code() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.claim_referral(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.redeem_certificate_credit(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_my_referral_summary() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_referral_code() TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_referral(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.redeem_certificate_credit(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_my_referral_summary() TO authenticated;
