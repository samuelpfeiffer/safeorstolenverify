import { createFileRoute } from "@tanstack/react-router";
import WhereIsGunSerialNumberPage from "@/pages/guides/WhereIsGunSerialNumberPage";

export const Route = createFileRoute("/where-is-the-serial-number-on-a-gun")({
  component: WhereIsGunSerialNumberPage,
});
