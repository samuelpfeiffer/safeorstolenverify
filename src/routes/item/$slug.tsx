import { createFileRoute, notFound } from "@tanstack/react-router";
import StolenItemDetailPage from "@/pages/StolenItemDetailPage";

export const Route = createFileRoute("/item/$slug")({
  // Nov 29 2026: every real item link ends with the first 8 characters of the item id
  // (StolenDatabasePage generateSlug). Anything else can never load an item, so it is a real 404.
  // No database lookup here: stolen_items is readable only by its owner, so a server-side lookup
  // would wrongly 404 a real item for its owner.
  loader: ({ params }) => {
    if (!/[a-f0-9]{8}$/i.test(params.slug)) throw notFound();
    return null;
  },
  component: StolenItemDetailPage,
});
