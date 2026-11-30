import { createFileRoute } from "@tanstack/react-router";
import BusinessPlanPage from "@/pages/business/BusinessPlanPage";

export const Route = createFileRoute("/business-plan")({
  component: BusinessPlanPage,
});
