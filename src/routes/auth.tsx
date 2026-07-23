import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { LangThemeToggle } from "@/components/lang-theme-toggle";

const searchSchema = z.object({ tab: z.enum(["signin", "signup", "forgot"]).optional() });

export const Route = createFileRoute("/auth")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({
    meta: [
      { title: "Sign in — Smart Village Complaint Portal" },
      { name: "description", content: "Sign in or create an account to report village issues, track complaints, and engage with your local governance." },
      { property: "og:title", content: "Sign in — Smart Village Complaint Portal" },
      { property: "og:description", content: "Sign in or create an account to report village issues, track complaints, and engage with your local governance." },
      { property: "og:url", content: "https://egramconnect.lovable.app/auth" },
    ],
    links: [{ rel: "canonical", href: "https://egramconnect.lovable.app/auth" }],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { tab } = Route.useSearch();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { t } = useI18n();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/dashboard" });
  }, [user, loading, navigate]);

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Signed in");
    navigate({ to: "/dashboard" });
  };

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.signUp({
      email: String(fd.get("email")),
      password: String(fd.get("password")),
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: {
          full_name: String(fd.get("full_name")),
          phone: String(fd.get("phone")),
          village: String(fd.get("village")),
        },
      },
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Account created. Check your email if confirmation is required.");
    navigate({ to: "/dashboard" });
  };

  const handleForgot = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(String(fd.get("email")), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Reset link sent.");
  };

  const handleGoogle = async () => {
    setBusy(true);
    const res = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/dashboard" });
    if (res.error) {
      setBusy(false);
      toast.error((res.error as Error).message);
      return;
    }
    if (res.redirected) return;
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2">
      <h1 className="sr-only">Sign in to Smart Village Complaint Portal</h1>
      <div className="hidden md:flex flex-col justify-between p-10 text-primary-foreground relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
        <div className="flex items-center gap-2 font-semibold">
          <div className="rounded-lg bg-white/15 p-2 backdrop-blur"><Sprout className="h-5 w-5" /></div>
          {t("appName")}
        </div>
        <div>
          <div className="text-3xl font-bold leading-tight">{t("tagline")}</div>
          <p className="mt-3 opacity-90">{t("heroSubtitle")}</p>
        </div>
        <div className="text-xs opacity-80">© {new Date().getFullYear()}</div>
      </div>
      <div className="flex flex-col">
        <div className="flex justify-end p-4"><LangThemeToggle /></div>
        <div className="flex-1 grid place-items-center px-4 pb-10">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>{t("signIn")} / {t("signUp")}</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue={tab ?? "signin"}>
                <TabsList className="grid grid-cols-3 w-full">
                  <TabsTrigger value="signin">{t("signIn")}</TabsTrigger>
                  <TabsTrigger value="signup">{t("signUp")}</TabsTrigger>
                  <TabsTrigger value="forgot">Forgot</TabsTrigger>
                </TabsList>

                <TabsContent value="signin" className="space-y-4 mt-4">
                  <Button type="button" variant="outline" className="w-full" onClick={handleGoogle} disabled={busy}>
                    Continue with Google
                  </Button>
                  <div className="text-center text-xs text-muted-foreground">or</div>
                  <form onSubmit={handleSignIn} className="space-y-3">
                    <div><Label>{t("email")}</Label><Input name="email" type="email" required /></div>
                    <div><Label>{t("password")}</Label><Input name="password" type="password" required minLength={6} /></div>
                    <Button type="submit" className="w-full" disabled={busy}>{t("signIn")}</Button>
                  </form>
                </TabsContent>

                <TabsContent value="signup" className="space-y-4 mt-4">
                  <Button type="button" variant="outline" className="w-full" onClick={handleGoogle} disabled={busy}>
                    Continue with Google
                  </Button>
                  <div className="text-center text-xs text-muted-foreground">or</div>
                  <form onSubmit={handleSignUp} className="space-y-3">
                    <div><Label>{t("fullName")}</Label><Input name="full_name" required /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label>{t("phone")}</Label><Input name="phone" /></div>
                      <div><Label>{t("village")}</Label><Input name="village" /></div>
                    </div>
                    <div><Label>{t("email")}</Label><Input name="email" type="email" required /></div>
                    <div><Label>{t("password")}</Label><Input name="password" type="password" required minLength={6} /></div>
                    <Button type="submit" className="w-full" disabled={busy}>{t("signUp")}</Button>
                  </form>
                </TabsContent>

                <TabsContent value="forgot" className="space-y-4 mt-4">
                  <form onSubmit={handleForgot} className="space-y-3">
                    <div><Label>{t("email")}</Label><Input name="email" type="email" required /></div>
                    <Button type="submit" className="w-full" disabled={busy}>{t("sendResetLink")}</Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}