import { createFileRoute, notFound } from "@tanstack/react-router";
import AffiliateRedirectPage, { AFFILIATE_TARGETS } from "@/pages/AffiliateRedirectPage";

export const Route = createFileRoute("/go/$slug")({
  // Nov 29 2026: unknown link names return a real 404 instead of a 200 "Link not found." page.
  loader: ({ params }) => {
    if (!Object.prototype.hasOwnProperty.call(AFFILIATE_TARGETS, params.slug)) throw notFound();
    return null;
  },
  component: AffiliateRedirectPage,
});
