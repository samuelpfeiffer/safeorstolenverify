import { createFileRoute, notFound } from "@tanstack/react-router";
import CaliforniaCountyGunStatisticsPage from "@/pages/CaliforniaCountyGunStatisticsPage";
import { caCountyBySlug } from "@/data/californiaCountyGunReports";

// Nov 30 2026: one page per California county with 250+ DOJ lost/stolen gun reports.
// Not nested under /california-stolen-gun-statistics so the state page renders as before.
export const Route = createFileRoute("/california-stolen-gun-statistics_/$county")({
  loader: ({ params }) => {
    const county = caCountyBySlug(params.county);
    if (!county) throw notFound();
    return { county };
  },
  component: function CaliforniaCountyRoute() {
    const { county } = Route.useLoaderData();
    return <CaliforniaCountyGunStatisticsPage county={county} />;
  },
});
