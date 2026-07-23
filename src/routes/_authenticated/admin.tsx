import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo } from "react";
import { BarChart3, ClipboardList, Download, FileText, TrendingUp, Users } from "lucide-react";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatusBadge, PriorityBadge } from "@/components/status-badge";
import { fetchAllComplaints, fetchCategories } from "@/lib/queries";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { fmtDate, STATUSES, type Status } from "@/lib/format";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Admin analytics — Smart Village Complaint Portal" },
      { name: "description", content: "Admin dashboard with complaint analytics, status breakdowns, and report exports." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

const COLORS = ["#16a34a", "#2563eb", "#f59e0b", "#dc2626", "#8b5cf6", "#06b6d4", "#ec4899", "#65a30d"];

function Admin() {
  const { isAdmin, isOfficer, loading } = useAuth();
  const navigate = useNavigate();
  const { t } = useI18n();
  const qc = useQueryClient();
  const { data: items = [] } = useQuery({ queryKey: ["all-complaints"], queryFn: fetchAllComplaints });
  const { data: cats = [] } = useQuery({ queryKey: ["cats"], queryFn: fetchCategories });

  useEffect(() => {
    if (!loading && !isAdmin && !isOfficer) navigate({ to: "/dashboard" });
  }, [loading, isAdmin, isOfficer, navigate]);

  const stats = useMemo(() => ({
    total: items.length,
    pending: items.filter((c) => ["submitted","under_review","assigned"].includes(c.status)).length,
    inProgress: items.filter((c) => c.status === "in_progress").length,
    resolved: items.filter((c) => c.status === "resolved").length,
  }), [items]);

  const byStatus = STATUSES.map((s) => ({ name: s.replace("_", " "), value: items.filter((i) => i.status === s).length }));
  const byCat = cats.map((c) => ({ name: c.name, value: items.filter((i) => i.category_id === c.id).length }));
  const monthly = (() => {
    const map = new Map<string, number>();
    items.forEach((i) => {
      const k = new Date(i.created_at).toLocaleString("en", { month: "short" });
      map.set(k, (map.get(k) ?? 0) + 1);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  })();

  const updateStatus = async (id: string, s: Status) => {
    const { error } = await supabase.from("complaints").update({ status: s, resolved_at: s === "resolved" ? new Date().toISOString() : null }).eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Updated");
    qc.invalidateQueries({ queryKey: ["all-complaints"] });
  };

  const exportPdf = async () => {
    const [{ default: jsPDF }, autoTable] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Smart Village Complaint Portal — Report", 14, 16);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 22);
    (autoTable.default as any)(doc, {
      startY: 28,
      head: [["Date", "Title", "Priority", "Status", "Location"]],
      body: items.slice(0, 200).map((c) => [fmtDate(c.created_at), c.title, c.priority, c.status, c.location_text ?? ""]),
    });
    doc.save("complaints-report.pdf");
  };

  const exportCsv = () => {
    const rows = [["id","date","title","priority","status","location","upvotes"]];
    items.forEach((c) => rows.push([c.id, c.created_at, c.title, c.priority, c.status, c.location_text ?? "", String(c.upvote_count)]));
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "complaints.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{t("admin")} {t("dashboard")}</h1>
          <p className="text-sm text-muted-foreground">{t("analytics")} & {t("reports")}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCsv}><Download className="h-4 w-4 mr-2" />CSV</Button>
          <Button onClick={exportPdf}><FileText className="h-4 w-4 mr-2" />{t("exportPdf")}</Button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t("totalComplaints"), value: stats.total, Icon: ClipboardList },
          { label: t("pending"), value: stats.pending, Icon: BarChart3 },
          { label: t("inProgress"), value: stats.inProgress, Icon: TrendingUp },
          { label: t("resolved"), value: stats.resolved, Icon: Users },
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

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>By Status</CardTitle></CardHeader>
          <CardContent style={{ height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={byStatus}>
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Bar dataKey="value" fill="hsl(155 50% 40%)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>By Category</CardTitle></CardHeader>
          <CardContent style={{ height: 280 }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie data={byCat} dataKey="value" nameKey="name" outerRadius={90} label>
                  {byCat.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Monthly trend</CardTitle></CardHeader>
          <CardContent style={{ height: 280 }}>
            <ResponsiveContainer>
              <LineChart data={monthly}>
                <XAxis dataKey="name" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="hsl(230 60% 50%)" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>All complaints</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {items.slice(0, 50).map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 border rounded-md p-3">
              <Link to="/complaints/$id" params={{ id: c.id }} className="flex-1 min-w-0">
                <div className="font-medium truncate">{c.title}</div>
                <div className="text-xs text-muted-foreground">{fmtDate(c.created_at)} · {c.location_text ?? "—"}</div>
              </Link>
              <div className="flex items-center gap-2">
                <PriorityBadge priority={c.priority} />
                <StatusBadge status={c.status} />
                <Select value={c.status} onValueChange={(v) => updateStatus(c.id, v as Status)}>
                  <SelectTrigger className="w-40 h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}