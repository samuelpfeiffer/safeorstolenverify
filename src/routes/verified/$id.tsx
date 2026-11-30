import { createFileRoute, redirect } from "@tanstack/react-router";

// Nov 30 2026: /verified/<id> used to show a "No Report Found" result for any id without looking
// anything up, so a made-up id (or the same path in other letter case, which skipped the redirect
// map) produced a fake clean result. Real certificates live at /proof/<id>. Nothing renders here:
// every /verified/... address goes to the check page.
export const Route = createFileRoute("/verified/$id")({
  beforeLoad: () => {
    throw redirect({ to: "/verify", statusCode: 301 });
  },
  component: () => null,
});
