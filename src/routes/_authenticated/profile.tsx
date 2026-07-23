import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "My profile — Smart Village Complaint Portal" },
      { name: "description", content: "Update your name, phone number, and village to keep your portal profile current." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Profile,
});

function Profile() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [p, setP] = useState<{ full_name: string; phone: string; village: string }>({ full_name: "", phone: "", village: "" });
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("full_name, phone, village").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data) setP({ full_name: data.full_name ?? "", phone: data.phone ?? "", village: data.village ?? "" });
    });
  }, [user]);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.from("profiles").update(p).eq("id", user!.id);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Saved");
  };
  return (
    <Card className="max-w-xl">
      <CardHeader><CardTitle>{t("profile")}</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={save} className="space-y-3">
          <div><Label>{t("email")}</Label><Input value={user?.email ?? ""} disabled /></div>
          <div><Label>{t("fullName")}</Label><Input value={p.full_name} onChange={(e) => setP({ ...p, full_name: e.target.value })} /></div>
          <div><Label>{t("phone")}</Label><Input value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} /></div>
          <div><Label>{t("village")}</Label><Input value={p.village} onChange={(e) => setP({ ...p, village: e.target.value })} /></div>
          <Button type="submit" disabled={busy}>{t("save")}</Button>
        </form>
      </CardContent>
    </Card>
  );
}