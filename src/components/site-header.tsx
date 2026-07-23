import { Link } from "@tanstack/react-router";
import { Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth";
import { LangThemeToggle } from "./lang-theme-toggle";

export function SiteHeader() {
  const { t } = useI18n();
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <div className="rounded-lg bg-primary p-1.5 text-primary-foreground">
            <Sprout className="h-5 w-5" />
          </div>
          <span className="hidden sm:inline">{t("appName")}</span>
        </Link>
        <div className="flex items-center gap-2">
          <LangThemeToggle />
          {user ? (
            <Button asChild size="sm"><Link to="/dashboard">{t("dashboard")}</Link></Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm"><Link to="/auth">{t("signIn")}</Link></Button>
              <Button asChild size="sm"><Link to="/auth" search={{ tab: "signup" }}>{t("getStarted")}</Link></Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}