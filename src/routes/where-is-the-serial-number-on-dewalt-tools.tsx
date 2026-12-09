import { createFileRoute } from "@tanstack/react-router";
import WhereIsDewaltSerialNumberPage from "@/pages/guides/WhereIsDewaltSerialNumberPage";

export const Route = createFileRoute("/where-is-the-serial-number-on-dewalt-tools")({
  component: WhereIsDewaltSerialNumberPage,
});
