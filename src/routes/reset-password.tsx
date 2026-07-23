import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset password — Smart Village Complaint Portal" },
      { name: "description", content: "Choose a new password for your Smart Village Complaint Portal account to regain secure access." },
      { property: "og:title", content: "Reset password — Smart Village Complaint Portal" },
      { property: "og:description", content: "Choose a new password for your Smart Village Complaint Portal account to regain secure access." },
      { property: "og:url", content: "https://egramconnect.lovable.app/reset-password" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://egramconnect.lovable.app/reset-password" }],
  }),
  component: ResetPage,
});

function ResetPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const handle = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: String(fd.get("password")) });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Password updated.");
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen grid place-items-center p-4 bg-background">
      <Card className="w-full max-w-md">
        <CardHeader><CardTitle>{t("resetPassword")}</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handle} className="space-y-3">
            <div><Label>{t("newPassword")}</Label><Input name="password" type="password" required minLength={6} /></div>
            <Button type="submit" className="w-full" disabled={busy}>{t("save")}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}