import { createFileRoute } from "@tanstack/react-router";
import CaliforniaGunStatisticsPage from "@/pages/CaliforniaGunStatisticsPage";

// Nov 30 2026: California DOJ lost and stolen gun counts, 2014 to Oct 2026 (data in src/data/californiaGunReports.ts).
export const Route = createFileRoute("/california-stolen-gun-statistics")({
  component: CaliforniaGunStatisticsPage,
});
