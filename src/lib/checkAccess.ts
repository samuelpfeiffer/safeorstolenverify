/**
 * Nov 30 2026 (owner): everyone signs in before using the checker, "just like how you have to
 * on Claude." Every check saves to their dashboard and they stay signed in like on any normal site.
 *
 * This switch covers the /verify chat. The server enforces the same rule on its own:
 * /verify-api answers a signed-out caller with 401 AUTH_REQUIRED.
 */
export const REQUIRE_ACCOUNT_FOR_CHECKS = true;

/** Plain wording used wherever the chat asks a signed-out visitor to sign in. */
export const ACCOUNT_PROMPT_TEXT =
  "**Sign in to keep going.** New here? A free account takes a few seconds with Google or email below, and I'll pick up right where you left off. Your first check is free, and every check you run is saved to your dashboard.";
