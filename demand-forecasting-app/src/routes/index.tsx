import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { LineChart, Upload, Brain, BarChart3, ArrowRight, Sparkles, TrendingUp, Database } from "lucide-react";
import { useProjects } from "@/lib/store";
import { LineChart as RLine, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, AreaChart, Area } from "recharts";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Dashboard — Demand.AI" }] }),
  component: Dashboard,
});

const sample = Array.from({ length: 12 }, (_, i) => ({
  m: `M${i + 1}`,
  demand: Math.round(180 + i * 12 + Math.sin(i / 1.5) * 25),
  forecast: Math.round(180 + i * 14 + Math.cos(i / 2) * 20),
}));

function Dashboard() {
  const projects = useProjects();
  const totalProjects = projects.length;
  const totalDemand = projects.reduce((a, p) => a + p.totalDemand, 0);
  const avgGrowth = projects.length
    ? projects.filter(p => p.trend === "up").length / projects.length * 100
    : 0;

  return (
    <div className="p-6 md:p-10 space-y-10 max-w-7xl">
      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-xs text-muted-foreground">
          <Sparkles className="size-3 text-primary" /> ML-powered demand intelligence
        </div>
        <h1 className="text-4xl md:text-5xl font-bold leading-tight">
          Forecast tomorrow's demand,<br />
          <span className="text-gradient">decide today</span>.
        </h1>
        <p className="text-muted-foreground max-w-2xl">
          Upload your sales, inventory, or product data and let the model surface trends, seasonality, and a confident demand forecast — visualized clearly so every decision is data-backed.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link to="/forecasting" className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-primary-foreground glow" style={{ background: "var(--gradient-primary)" }}>
            Start Forecasting <ArrowRight className="size-4" />
          </Link>
          <Link to="/workflow" className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-medium hover:bg-secondary transition">
            See the workflow
          </Link>
        </div>
      </motion.section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { label: "Projects", value: totalProjects, icon: Database, hint: "Saved analyses" },
          { label: "Total forecasted demand", value: totalDemand.toLocaleString(), icon: TrendingUp, hint: "Across all products" },
          { label: "Growth signals", value: `${avgGrowth.toFixed(0)}%`, icon: Brain, hint: "Projects trending up" },
        ].map((c, i) => (
          <motion.div key={c.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">{c.label}</span>
              <c.icon className="size-4 text-primary" />
            </div>
            <div className="mt-3 text-3xl font-bold">{c.value}</div>
            <div className="text-xs text-muted-foreground mt-1">{c.hint}</div>
          </motion.div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold">Demand vs Forecast (sample)</h3>
              <p className="text-xs text-muted-foreground">Run a real forecast on the Forecasting page</p>
            </div>
            <LineChart className="size-4 text-primary" />
          </div>
          <div className="h-72">
            <ResponsiveContainer>
              <AreaChart data={sample}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-1)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--color-chart-1)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-chart-2)" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="var(--color-chart-2)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
                <Area type="monotone" dataKey="demand" stroke="var(--color-chart-1)" fill="url(#g1)" strokeWidth={2} />
                <Area type="monotone" dataKey="forecast" stroke="var(--color-chart-2)" fill="url(#g2)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold">How it works</h3>
          {[
            { icon: Upload, t: "Upload data", d: "CSV, Excel, or PDF with sales history." },
            { icon: Brain, t: "ML models", d: "Linear regression, Random Forest, XGBoost." },
            { icon: BarChart3, t: "Visualize", d: "Interactive charts + downloadable report." },
          ].map((s, i) => (
            <motion.div key={s.t} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.1 }}
              className="flex gap-3 rounded-xl bg-secondary/40 p-3">
              <div className="size-9 rounded-lg flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
                <s.icon className="size-4 text-primary-foreground" />
              </div>
              <div>
                <div className="text-sm font-medium">{s.t}</div>
                <div className="text-xs text-muted-foreground">{s.d}</div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>
    </div>
  );
}
