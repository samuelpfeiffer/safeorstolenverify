import { createFileRoute } from "@tanstack/react-router";
import WhereIsIPhoneSerialNumberPage from "@/pages/guides/WhereIsIPhoneSerialNumberPage";

export const Route = createFileRoute("/where-is-the-serial-number-on-iphone")({
  component: WhereIsIPhoneSerialNumberPage,
});
