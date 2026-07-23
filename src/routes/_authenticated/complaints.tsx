import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { StatusBadge, PriorityBadge } from "@/components/status-badge";
import { fetchMyComplaints } from "@/lib/queries";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { fmtDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/complaints")({
  head: () => ({
    meta: [
      { title: "My complaints — Smart Village Complaint Portal" },
      { name: "description", content: "Search and review every complaint you've submitted, with status and priority at a glance." },
    ],
  }),
  component: List,
});

function List() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const { data: items = [] } = useQuery({ queryKey: ["my-complaints", user?.id], queryFn: () => fetchMyComplaints(user!.id), enabled: !!user });
  const filtered = items.filter((c) => c.title.toLowerCase().includes(q.toLowerCase()) || (c.description ?? "").toLowerCase().includes(q.toLowerCase()));
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <CardTitle>{t("myComplaints")}</CardTitle>
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="max-w-xs" />
      </CardHeader>
      <CardContent className="space-y-2">
        {filtered.length === 0 && <p className="text-sm text-muted-foreground">{t("noData")}</p>}
        {filtered.map((c) => (
          <Link key={c.id} to="/complaints/$id" params={{ id: c.id }} className="flex flex-wrap items-center justify-between gap-2 border rounded-md p-3 hover:bg-muted/50">
            <div>
              <div className="font-medium">{c.title}</div>
              <div className="text-xs text-muted-foreground">{fmtDate(c.created_at)} · {c.location_text ?? "—"}</div>
            </div>
            <div className="flex gap-2"><PriorityBadge priority={c.priority} /><StatusBadge status={c.status} /></div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}