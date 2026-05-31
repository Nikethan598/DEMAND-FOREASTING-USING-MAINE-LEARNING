import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useProjects } from "@/lib/store";
import { Activity, TrendingUp, TrendingDown } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/total-demands")({
  head: () => ({ meta: [{ title: "Total Demands — Demand.AI" }] }),
  component: TotalDemands,
});

function useCount(target: number) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const dur = 900;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setV(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target]);
  return v;
}

function TotalDemands() {
  const projects = useProjects();
  const total = projects.reduce((a, p) => a + p.totalDemand, 0);
  const animated = useCount(total);
  const up = projects.filter(p => p.trend === "up").length;
  const down = projects.filter(p => p.trend === "down").length;

  const data = projects.map(p => ({ name: p.name.length > 14 ? p.name.slice(0, 12) + "…" : p.name, demand: p.totalDemand }));

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold">Total <span className="text-gradient">Demand</span></h1>
        <p className="text-muted-foreground mt-2">Live aggregate across every forecast you've run. Updates as you add or remove projects.</p>
      </div>

      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
        className="glass-card rounded-3xl p-10 text-center glow">
        <div className="text-xs uppercase tracking-widest text-muted-foreground">Aggregate forecasted demand</div>
        <div className="mt-4 text-6xl md:text-7xl font-bold text-gradient tabular-nums">{animated.toLocaleString()}</div>
        <div className="mt-3 text-sm text-muted-foreground">units across {projects.length} project{projects.length === 1 ? "" : "s"}</div>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { l: "Projects analyzed", v: projects.length, icon: Activity, c: "text-primary" },
          { l: "Trending up", v: up, icon: TrendingUp, c: "text-emerald-400" },
          { l: "Trending down", v: down, icon: TrendingDown, c: "text-rose-400" },
        ].map((s, i) => (
          <motion.div key={s.l} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="glass-card rounded-2xl p-5 flex items-center gap-4">
            <div className="size-12 rounded-xl bg-secondary/60 flex items-center justify-center"><s.icon className={`size-5 ${s.c}`} /></div>
            <div>
              <div className="text-xs text-muted-foreground">{s.l}</div>
              <div className="text-2xl font-bold">{s.v}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {data.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6">
          <h3 className="font-semibold mb-4">Demand by project</h3>
          <div className="h-80">
            <ResponsiveContainer>
              <BarChart data={data}>
                <defs>
                  <linearGradient id="bd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-1)" />
                    <stop offset="100%" stopColor="var(--color-chart-2)" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" stroke="var(--color-muted-foreground)" fontSize={11} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
                <Bar dataKey="demand" fill="url(#bd)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      )}
    </div>
  );
}
