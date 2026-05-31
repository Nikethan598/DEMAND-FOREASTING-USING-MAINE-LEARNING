import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { LayoutDashboard, LineChart, FolderKanban, Activity, GitBranch, Users } from "lucide-react";
import type { ReactNode } from "react";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/forecasting", label: "Forecasting", icon: LineChart },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/total-demands", label: "Total Demands", icon: Activity },
  { to: "/workflow", label: "Workflow", icon: GitBranch },
  { to: "/developers", label: "Developers", icon: Users },
];

export function AppShell({ children }: { children?: ReactNode }) {
  const path = useRouterState({ select: s => s.location.pathname });
  return (
    <div className="flex min-h-screen">
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-sidebar/80 backdrop-blur-xl sticky top-0 h-screen">
        <div className="px-6 py-6">
          <div className="text-xl font-bold tracking-tight">
            <span className="text-gradient">Demand</span><span className="text-foreground">.AI</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">ML-powered forecasting</p>
        </div>
        <nav className="flex-1 px-3 space-y-1">
          {nav.map(({ to, label, icon: Icon }) => {
            const active = path === to;
            return (
              <Link key={to} to={to}
                className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"}`}>
                {active && (
                  <motion.span layoutId="active-nav" className="absolute inset-0 rounded-lg"
                    style={{ background: "var(--gradient-primary)" }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }} />
                )}
                <Icon className="relative size-4" />
                <span className="relative">{label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="p-4 text-xs text-muted-foreground border-t border-border">
          v1.0 · Demand Intelligence
        </div>
      </aside>
      <main className="flex-1 min-w-0">
        <div className="md:hidden flex gap-2 overflow-x-auto p-3 border-b border-border bg-sidebar/80 backdrop-blur">
          {nav.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs bg-secondary text-secondary-foreground whitespace-nowrap">
              <Icon className="size-3.5" />{label}
            </Link>
          ))}
        </div>
        <motion.div key={path} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          {children ?? <Outlet />}
        </motion.div>
      </main>
    </div>
  );
}
