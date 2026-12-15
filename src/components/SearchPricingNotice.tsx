import { FREE_SEARCHES_PAUSED, SEARCH_PRICING_NOTICE } from '@/lib/searchPricingPolicy';

export function SearchPricingNotice() {
  if (!FREE_SEARCHES_PAUSED) return null;

  return (
    <aside aria-label="Temporary search pricing" className="shrink-0 border-b border-border bg-muted px-4 py-2.5 text-sm text-foreground">
      <p className="mx-auto max-w-5xl">{SEARCH_PRICING_NOTICE}</p>
    </aside>
  );
}
