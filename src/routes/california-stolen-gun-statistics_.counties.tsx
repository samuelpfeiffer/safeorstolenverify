import { createFileRoute } from "@tanstack/react-router";
import CaliforniaCountiesGunIndexPage from "@/pages/CaliforniaCountiesGunIndexPage";

// Nov 30 2026: every California county's DOJ lost/stolen gun count, with the CSV download.
export const Route = createFileRoute("/california-stolen-gun-statistics_/counties")({
  component: CaliforniaCountiesGunIndexPage,
});
