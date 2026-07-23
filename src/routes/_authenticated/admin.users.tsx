import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/users")({
  head: () => ({
    meta: [
      { title: "User management — Smart Village Complaint Portal" },
      { name: "description", content: "Manage villagers, officers, and admins, and grant or revoke roles across the portal." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Users,
});

function Users() {
  const { isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState<any[]>([]);

  useEffect(() => { if (!loading && !isAdmin) navigate({ to: "/dashboard" }); }, [loading, isAdmin, navigate]);

  const load = async () => {
    const { data: profiles } = await supabase.from("profiles").select("id, full_name, phone, village");
    const { data: roles } = await supabase.from("user_roles").select("user_id, role");
    const map = new Map<string, string[]>();
    (roles ?? []).forEach((r: any) => { const arr = map.get(r.user_id) ?? []; arr.push(r.role); map.set(r.user_id, arr); });
    setRows((profiles ?? []).map((p: any) => ({ ...p, roles: map.get(p.id) ?? [] })));
  };
  useEffect(() => { load(); }, []);

  const promote = async (userId: string, role: "admin" | "officer") => {
    const { error } = await supabase.from("user_roles").insert({ user_id: userId, role });
    if (error) return toast.error(error.message);
    toast.success("Role added");
    load();
  };

  return (
    <Card>
      <CardHeader><CardTitle>Users & roles</CardTitle></CardHeader>
      <CardContent className="space-y-2">
        {rows.map((u) => (
          <div key={u.id} className="flex flex-wrap items-center justify-between gap-2 border rounded-md p-3">
            <div>
              <div className="font-medium">{u.full_name ?? "—"}</div>
              <div className="text-xs text-muted-foreground">{u.village ?? ""} · {u.phone ?? ""}</div>
              <div className="text-xs mt-1">Roles: {u.roles.join(", ") || "villager"}</div>
            </div>
            <div className="flex gap-2">
              {!u.roles.includes("officer") && <Button size="sm" variant="outline" onClick={() => promote(u.id, "officer")}>Make officer</Button>}
              {!u.roles.includes("admin") && <Button size="sm" onClick={() => promote(u.id, "admin")}>Make admin</Button>}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}