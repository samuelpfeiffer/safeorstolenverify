import { createFileRoute } from "@tanstack/react-router";
import StolenAlertsPage from "@/pages/StolenAlertsPage";

export const Route = createFileRoute("/stolen-alerts/")({
  component: StolenAlertsPage,
});
