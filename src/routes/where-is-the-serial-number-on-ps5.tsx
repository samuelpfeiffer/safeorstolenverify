import { createFileRoute } from "@tanstack/react-router";
import WhereIsPS5SerialNumberPage from "@/pages/guides/WhereIsPS5SerialNumberPage";

export const Route = createFileRoute("/where-is-the-serial-number-on-ps5")({
  component: WhereIsPS5SerialNumberPage,
});
