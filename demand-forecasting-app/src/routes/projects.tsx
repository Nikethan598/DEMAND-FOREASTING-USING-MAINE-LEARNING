import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { deleteProject, useProjects } from "@/lib/store";
import { FolderKanban, Trash2, TrendingUp, TrendingDown, Minus, FileText } from "lucide-react";
import { toast, Toaster } from "sonner";

export const Route = createFileRoute("/projects")({
  head: () => ({ meta: [{ title: "Projects — Demand.AI" }] }),
  component: Projects,
});

function Projects() {
  const projects = useProjects();
  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl">
      <Toaster theme="dark" position="top-right" />
      <div>
        <h1 className="text-3xl md:text-4xl font-bold">Saved <span className="text-gradient">Projects</span></h1>
        <p className="text-muted-foreground mt-2">Every forecast you save lives here. Re-open or remove anytime.</p>
      </div>

      {projects.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <FolderKanban className="size-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No projects yet.</p>
          <Link to="/forecasting" className="inline-block mt-4 rounded-lg px-4 py-2 text-sm font-semibold text-primary-foreground" style={{ background: "var(--gradient-primary)" }}>
            Create first forecast
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p, i) => {
            const Icon = p.trend === "up" ? TrendingUp : p.trend === "down" ? TrendingDown : Minus;
            const c = p.trend === "up" ? "text-emerald-400" : p.trend === "down" ? "text-rose-400" : "text-muted-foreground";
            return (
              <motion.div key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4 }} className="glass-card rounded-2xl p-5 group">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{p.name}</h3>
                    <div className="text-xs text-muted-foreground mt-0.5">{p.product}</div>
                  </div>
                  <Icon className={`size-4 ${c}`} />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-secondary/40 p-2">
                    <div className="text-muted-foreground">Total demand</div>
                    <div className="font-bold text-sm">{p.totalDemand.toLocaleString()}</div>
                  </div>
                  <div className="rounded-lg bg-secondary/40 p-2">
                    <div className="text-muted-foreground">Horizon</div>
                    <div className="font-bold text-sm">{p.horizon} {p.unit}</div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-3 line-clamp-2">{p.recommendation}</p>
                <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><FileText className="size-3" />{p.fileName || "—"}</span>
                  <button onClick={() => { deleteProject(p.id); toast.success("Deleted"); }}
                    className="opacity-0 group-hover:opacity-100 transition text-rose-400 hover:text-rose-300 inline-flex items-center gap-1">
                    <Trash2 className="size-3" /> Remove
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
