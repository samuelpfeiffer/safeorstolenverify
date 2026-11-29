import { createFileRoute, notFound } from "@tanstack/react-router";
import SharedReportPage from "@/pages/SharedReportPage";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/shared/$shareCode")({
  // Nov 29 2026: a share code that does not exist returns a real 404 (was a 200 "Report Not Found"
  // page). Read-only lookup through the same public function the page uses. If the lookup itself
  // fails, the page renders as before.
  loader: async ({ params }) => {
    const { data, error } = await supabase
      .rpc("get_shared_report_by_code", { p_share_code: params.shareCode })
      .maybeSingle();
    if (!error && !data) throw notFound();
    return null;
  },
  component: SharedReportPage,
});
