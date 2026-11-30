/**
 * Nov 30 2026 (owner, Nov 10): people sign up (free) before running a check, so every check
 * saves to their dashboard and they stay signed in like on any normal site.
 *
 * One switch for the whole chat: set this to false to let signed-out visitors run their
 * 1 free check again without an account. Nothing else needs to change.
 */
export const REQUIRE_ACCOUNT_FOR_CHECKS = true;

/** Plain wording used wherever the chat asks a signed-out visitor to sign up. */
export const ACCOUNT_PROMPT_TEXT =
  "**Create a free account to run this check.** It takes a few seconds. Sign up with Google or email below and I'll run it as soon as you're in. Your first check is free, and every check you run is saved to your dashboard.";
