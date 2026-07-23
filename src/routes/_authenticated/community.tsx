import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowBigUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge, PriorityBadge } from "@/components/status-badge";
import { fetchAllComplaints, fetchMyVotes, toggleVote } from "@/lib/queries";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { fmtDate } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/community")({
  head: () => ({
    meta: [
      { title: "Community — Smart Village Complaint Portal" },
      { name: "description", content: "Browse and upvote village complaints from your community to help prioritize the issues that matter most." },
    ],
  }),
  component: Community,
});

function Community() {
  const { user } = useAuth();
  const { t } = useI18n();
  const qc = useQueryClient();
  const { data: items = [] } = useQuery({ queryKey: ["all-complaints"], queryFn: fetchAllComplaints });
  const { data: votes = new Set<string>() } = useQuery({ queryKey: ["my-votes", user?.id], queryFn: () => fetchMyVotes(user!.id), enabled: !!user });
  const sorted = [...items].sort((a, b) => b.upvote_count - a.upvote_count);

  const vote = async (id: string) => {
    if (!user) return;
    try {
      await toggleVote(id, user.id, votes.has(id));
      qc.invalidateQueries({ queryKey: ["all-complaints"] });
      qc.invalidateQueries({ queryKey: ["my-votes", user.id] });
    } catch (e) { toast.error((e as Error).message); }
  };

  return (
    <>
      <h1 className="sr-only">Community complaints</h1>
      <Card>
      <CardHeader><CardTitle>{t("community")}</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {sorted.map((c) => (
          <div key={c.id} className="flex gap-3 border rounded-md p-3">
            <Button variant={votes.has(c.id) ? "default" : "outline"} size="sm" className="flex-col h-auto py-2" onClick={() => vote(c.id)}>
              <ArrowBigUp className="h-4 w-4" />
              <span className="text-xs">{c.upvote_count}</span>
            </Button>
            <Link to="/complaints/$id" params={{ id: c.id }} className="flex-1">
              <div className="font-medium">{c.title}</div>
              <div className="text-xs text-muted-foreground">{fmtDate(c.created_at)} · {c.location_text ?? "—"}</div>
              <div className="flex gap-2 mt-2"><PriorityBadge priority={c.priority} /><StatusBadge status={c.status} /></div>
            </Link>
          </div>
        ))}
        {sorted.length === 0 && <p className="text-sm text-muted-foreground">{t("noData")}</p>}
      </CardContent>
      </Card>
    </>
  );
}