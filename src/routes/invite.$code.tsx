import { createFileRoute } from "@tanstack/react-router";
import InvitePage from "@/pages/InvitePage";

// Nov 30 2026: invite links from the dashboard ("give a certificate, get a certificate").
export const Route = createFileRoute("/invite/$code")({
  component: InvitePage,
});
