import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";
import { fetchNotifications } from "@/lib/queries";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { fmtDate } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/notifications")({
  head: () => ({
    meta: [
      { title: "Notifications — Smart Village Complaint Portal" },
      { name: "description", content: "In-app alerts for complaint status updates, assignments, and resolutions." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Notif,
});

function Notif() {
  const { user } = useAuth();
  const { t } = useI18n();
  const qc = useQueryClient();
  const { data: items = [] } = useQuery({ queryKey: ["notifs", user?.id], queryFn: () => fetchNotifications(user!.id), enabled: !!user });
  const markAll = async () => {
    await supabase.from("notifications").update({ read: true }).eq("user_id", user!.id).eq("read", false);
    qc.invalidateQueries({ queryKey: ["notifs", user!.id] });
  };
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{t("notifications")}</CardTitle>
        <Button variant="outline" size="sm" onClick={markAll}>{t("markAllRead")}</Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {items.length === 0 && <p className="text-sm text-muted-foreground">{t("noData")}</p>}
        {items.map((n: any) => (
          <div key={n.id} className={`flex items-start gap-3 border rounded-md p-3 ${n.read ? "opacity-60" : ""}`}>
            <div className="rounded-full bg-primary/10 text-primary p-2"><Bell className="h-4 w-4" /></div>
            <div className="flex-1">
              <div className="font-medium">{n.title}</div>
              <div className="text-sm text-muted-foreground">{n.message}</div>
              <div className="text-xs text-muted-foreground mt-1">{fmtDate(n.created_at)}</div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}