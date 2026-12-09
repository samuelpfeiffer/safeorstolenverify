import { createFileRoute } from "@tanstack/react-router";
import WhereIsXboxSerialNumberPage from "@/pages/guides/WhereIsXboxSerialNumberPage";

export const Route = createFileRoute("/where-is-the-serial-number-on-xbox")({
  component: WhereIsXboxSerialNumberPage,
});
