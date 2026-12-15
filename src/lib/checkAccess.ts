/**
 * Nov 30 2026 (owner): everyone signs in before using the checker, "just like how you have to
 * on Claude." Every check saves to their dashboard and they stay signed in like on any normal site.
 *
 * This switch covers the /verify chat. The server enforces the same rule on its own:
 * /verify-api answers a signed-out caller with 401 AUTH_REQUIRED.
 */
export const REQUIRE_ACCOUNT_FOR_CHECKS = true;

import { FREE_SEARCHES_PAUSED } from "./searchPricingPolicy";

/** Plain wording used wherever the chat asks a signed-out visitor to sign in. */
export const ACCOUNT_PROMPT_TEXT =
  "**Sign in to keep going.** New here? Create a free account with Google or email below and I’ll pick up where you left off. " +
  (FREE_SEARCHES_PAUSED ? "Searches require payment. " : "Your first check is free. ") +
  "Every check you run is saved to your dashboard.";
