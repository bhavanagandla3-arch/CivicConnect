import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Check } from "lucide-react";
import { StatusBadge, PriorityBadge } from "@/components/status-badge";
import { fetchComplaint, fetchStatusHistory } from "@/lib/queries";
import { fmtDate, STATUSES, type Status } from "@/lib/format";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/complaints/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `Complaint #${params.id.slice(0, 8)} — Smart Village Complaint Portal` },
      { name: "description", content: "Detailed view of a village complaint, including status timeline, location, photos, and staff actions." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Detail,
});

function Detail() {
  const { id } = Route.useParams();
  const { t } = useI18n();
  const { isAdmin, isOfficer } = useAuth();
  const qc = useQueryClient();
  const { data: c } = useQuery({ queryKey: ["complaint", id], queryFn: () => fetchComplaint(id) });
  const { data: history = [] } = useQuery({ queryKey: ["complaint-history", id], queryFn: () => fetchStatusHistory(id) });

  const updateStatus = async (s: Status) => {
    const { error } = await supabase.from("complaints").update({ status: s, resolved_at: s === "resolved" ? new Date().toISOString() : null }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Status updated");
    qc.invalidateQueries({ queryKey: ["complaint", id] });
    qc.invalidateQueries({ queryKey: ["complaint-history", id] });
  };

  if (!c) return <p>Loading…</p>;
  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>{c.title}</CardTitle>
              <div className="flex gap-2"><PriorityBadge priority={c.priority} /><StatusBadge status={c.status} /></div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">{c.description}</p>
            {c.ai_summary && <p className="text-xs italic text-muted-foreground">AI: {c.ai_summary}</p>}
            <div className="text-xs text-muted-foreground">{fmtDate(c.created_at)} · {c.location_text ?? "—"}</div>
            {c.image_urls && c.image_urls.length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {c.image_urls.map((u) => <img key={u} src={u} alt="" className="rounded-md border aspect-square object-cover" />)}
              </div>
            )}
          </CardContent>
        </Card>
        {(isAdmin || isOfficer) && (
          <Card>
            <CardHeader><CardTitle>Update status</CardTitle></CardHeader>
            <CardContent>
              <Select value={c.status} onValueChange={(v) => updateStatus(v as Status)}>
                <SelectTrigger className="max-w-xs"><SelectValue /></SelectTrigger>
                <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </CardContent>
          </Card>
        )}
      </div>
      <Card>
        <CardHeader><CardTitle>{t("timeline")}</CardTitle></CardHeader>
        <CardContent>
          <ol className="relative border-l ml-2 space-y-4">
            {history.map((h: any) => (
              <li key={h.id} className="ml-4">
                <div className="absolute -left-1.5 mt-1 h-3 w-3 rounded-full bg-primary" />
                <div className="text-sm font-medium capitalize">{String(h.status).replace("_", " ")}</div>
                <div className="text-xs text-muted-foreground">{fmtDate(h.created_at)}</div>
              </li>
            ))}
            {history.length === 0 && <li className="ml-4 text-sm text-muted-foreground">No events yet.</li>}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}