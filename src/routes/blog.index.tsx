import { createFileRoute } from "@tanstack/react-router";
import BlogIndexPage from "@/pages/BlogIndexPage";
import { blogIndexQueryOptions } from "@/lib/blogPostQuery";

export const Route = createFileRoute("/blog/")({
  // Load posts during server rendering so every article link is in the
  // crawler-facing HTML. A database hiccup must never break the page.
  loader: async ({ context }) => {
    // Nov 29 2026: return the posts so the browser's first render matches the server HTML
    // (the query cache is not sent to the browser; without this, /blog threw React error #418).
    try {
      return await context.queryClient.ensureQueryData(blogIndexQueryOptions());
    } catch {
      // The component retries in the browser.
      return null;
    }
  },
  component: BlogIndexPage,
});
