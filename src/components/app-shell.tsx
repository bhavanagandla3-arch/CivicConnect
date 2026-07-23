import { Link, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Map,
  Plus,
  ShieldCheck,
  Sprout,
  User as UserIcon,
  Users,
  Vote,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useI18n, type TKey } from "@/lib/i18n";
import { LangThemeToggle } from "./lang-theme-toggle";
import type { ComponentType, ReactNode } from "react";

type NavItem = { to: string; icon: ComponentType<{ className?: string }>; key: TKey };

const userNav: NavItem[] = [
  { to: "/dashboard", icon: LayoutDashboard, key: "dashboard" },
  { to: "/submit", icon: Plus, key: "submitComplaint" },
  { to: "/complaints", icon: ClipboardList, key: "myComplaints" },
  { to: "/community", icon: Vote, key: "community" },
  { to: "/map", icon: Map, key: "villageMap" },
  { to: "/notifications", icon: Bell, key: "notifications" },
  { to: "/profile", icon: UserIcon, key: "profile" },
];

const adminNav: NavItem[] = [
  { to: "/admin", icon: ShieldCheck, key: "admin" },
  { to: "/admin/users", icon: Users, key: "users" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { t } = useI18n();
  const { signOut, isAdmin, isOfficer, user } = useAuth();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const items = [...userNav, ...((isAdmin || isOfficer) ? adminNav : [])];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background">
      <aside className="md:w-64 md:fixed md:inset-y-0 md:flex md:flex-col bg-sidebar text-sidebar-foreground">
        <div className="flex items-center gap-2 px-5 py-5 border-b border-sidebar-border">
          <div className="rounded-lg bg-sidebar-primary p-1.5 text-sidebar-primary-foreground">
            <Sprout className="h-5 w-5" />
          </div>
          <div className="font-semibold leading-tight text-sm">{t("appName")}</div>
        </div>
        <nav className="flex md:flex-col gap-1 p-3 overflow-x-auto md:overflow-visible">
          {items.map((item) => {
            const active = pathname === item.to || (item.to !== "/dashboard" && pathname.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors",
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {t(item.key)}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto p-3 border-t border-sidebar-border hidden md:block">
          <div className="text-xs opacity-80 truncate mb-2">{user?.email}</div>
          <Button variant="secondary" size="sm" className="w-full" onClick={signOut}>
            <LogOut className="h-4 w-4 mr-2" /> {t("signOut")}
          </Button>
        </div>
      </aside>
      <div className="flex-1 md:ml-64">
        <header className="sticky top-0 z-30 h-14 border-b bg-background/80 backdrop-blur flex items-center justify-between px-4">
          <div className="font-medium text-sm md:hidden truncate">{t("appName")}</div>
          <div className="ml-auto flex items-center gap-2">
            <LangThemeToggle />
            <Button variant="ghost" size="sm" onClick={signOut} className="md:hidden" aria-label="Sign out">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>
        <main className="p-4 md:p-6 max-w-7xl mx-auto">{children}</main>
      </div>
    </div>
  );
}