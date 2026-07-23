import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, ClipboardList, Plus, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { fetchMyComplaints } from "@/lib/queries";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { fmtDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Smart Village Complaint Portal" },
      { name: "description", content: "Your personal overview of submitted complaints, statuses, and quick actions for the Smart Village Complaint Portal." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { data: complaints = [] } = useQuery({
    queryKey: ["my-complaints", user?.id],
    queryFn: () => fetchMyComplaints(user!.id),
    enabled: !!user,
  });
  const stats = {
    total: complaints.length,
    pending: complaints.filter((c) => ["submitted", "under_review", "assigned"].includes(c.status)).length,
    inProgress: complaints.filter((c) => c.status === "in_progress").length,
    resolved: complaints.filter((c) => c.status === "resolved").length,
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("dashboard")}</h1>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>
        <Button asChild><Link to="/submit"><Plus className="h-4 w-4 mr-2" />{t("submitComplaint")}</Link></Button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t("totalComplaints"), value: stats.total, Icon: ClipboardList },
          { label: t("pending"), value: stats.pending, Icon: BarChart3 },
          { label: t("inProgress"), value: stats.inProgress, Icon: TrendingUp },
          { label: t("resolved"), value: stats.resolved, Icon: ClipboardList },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="pt-6 flex items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
                <div className="text-3xl font-bold mt-1">{s.value}</div>
              </div>
              <div className="rounded-lg bg-primary/10 p-3 text-primary"><s.Icon className="h-5 w-5" /></div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>{t("myComplaints")}</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {complaints.length === 0 && <p className="text-sm text-muted-foreground">{t("noData")}</p>}
          {complaints.slice(0, 8).map((c) => (
            <Link key={c.id} to="/complaints/$id" params={{ id: c.id }} className="flex items-center justify-between border rounded-md p-3 hover:bg-muted/50">
              <div>
                <div className="font-medium">{c.title}</div>
                <div className="text-xs text-muted-foreground">{fmtDate(c.created_at)}</div>
              </div>
              <StatusBadge status={c.status} />
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}