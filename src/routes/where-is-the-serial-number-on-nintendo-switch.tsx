import { createFileRoute } from "@tanstack/react-router";
import WhereIsSwitchSerialNumberPage from "@/pages/guides/WhereIsSwitchSerialNumberPage";

export const Route = createFileRoute(
  "/where-is-the-serial-number-on-nintendo-switch",
)({
  component: WhereIsSwitchSerialNumberPage,
});
