import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Database, Settings2, Brain, BarChart3, Users, ArrowRight, ShoppingCart, Package, Tag, Calendar, UserCircle, Globe,
} from "lucide-react";

export const Route = createFileRoute("/workflow")({
  head: () => ({ meta: [{ title: "Workflow — Demand.AI" }] }),
  component: Workflow,
});

const stages = [
  {
    title: "Data Collection",
    color: "from-sky-400/30 to-sky-500/10",
    icon: Database,
    items: [
      { i: ShoppingCart, t: "Sales Data" },
      { i: Package, t: "Inventory Data" },
      { i: Tag, t: "Product Data" },
      { i: Calendar, t: "Time / Date Data" },
      { i: UserCircle, t: "Customer Data" },
      { i: Globe, t: "External (Market, Weather)" },
    ],
  },
  {
    title: "Data Preprocessing",
    color: "from-emerald-400/30 to-emerald-500/10",
    icon: Settings2,
    items: [
      { t: "Data Cleaning — missing values, outliers" },
      { t: "Transformation — encoding, scaling" },
      { t: "Feature Engineering" },
      { t: "Train / Test Split" },
    ],
  },
  {
    title: "Model Training",
    color: "from-violet-400/30 to-violet-500/10",
    icon: Brain,
    items: [
      { t: "Linear Regression" },
      { t: "Random Forest" },
      { t: "XGBoost" },
      { t: "scikit-learn" },
    ],
  },
  {
    title: "Prediction",
    color: "from-orange-400/30 to-orange-500/10",
    icon: BarChart3,
    items: [
      { t: "Input new data" },
      { t: "Run trained model" },
      { t: "Demand forecast output" },
    ],
  },
  {
    title: "Visualization",
    color: "from-cyan-400/30 to-cyan-500/10",
    icon: BarChart3,
    items: [
      { t: "Line & Bar graphs" },
      { t: "Pie charts" },
      { t: "Data tables" },
      { t: "Exportable reports" },
    ],
  },
  {
    title: "Users",
    color: "from-pink-400/30 to-pink-500/10",
    icon: Users,
    items: [
      { t: "Business teams" },
      { t: "Analysts" },
      { t: "Decision makers" },
    ],
  },
];

function Workflow() {
  return (
    <div className="p-6 md:p-10 space-y-10 max-w-7xl">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold">Project <span className="text-gradient">Workflow</span></h1>
        <p className="text-muted-foreground mt-2 max-w-2xl">
          A complete ML pipeline — from raw business data to actionable forecasts in the hands of decision makers. A continuous feedback loop keeps the model sharper over time.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3 relative">
        {stages.map((s, i) => (
          <motion.div key={s.title}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: i * 0.08, duration: 0.5 }}
            className="relative glass-card rounded-2xl p-6 overflow-hidden">
            <div className={`absolute inset-0 bg-gradient-to-br ${s.color} opacity-60 pointer-events-none`} />
            <div className="relative">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl flex items-center justify-center" style={{ background: "var(--gradient-primary)" }}>
                  <s.icon className="size-5 text-primary-foreground" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Stage {i + 1}</div>
                  <h3 className="font-semibold">{s.title}</h3>
                </div>
              </div>
              <ul className="mt-4 space-y-2">
                {s.items.map((it: any, j) => (
                  <motion.li key={j} initial={{ opacity: 0, x: -8 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                    transition={{ delay: i * 0.08 + j * 0.05 }}
                    className="flex items-center gap-2 text-sm rounded-lg bg-background/40 px-3 py-2 border border-border">
                    {it.i ? <it.i className="size-3.5 text-primary" /> : <span className="size-1.5 rounded-full bg-primary" />}
                    <span>{it.t}</span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
        className="glass-card rounded-2xl p-6 flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
        <span>Continuous feedback loop</span>
        <motion.div animate={{ x: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}>
          <ArrowRight className="size-4 text-primary" />
        </motion.div>
        <span>Predictions feed back into the dataset</span>
        <motion.div animate={{ x: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.6, delay: 0.3 }}>
          <ArrowRight className="size-4 text-primary" />
        </motion.div>
        <span>Model improves with every cycle</span>
      </motion.div>

      <div className="glass-card rounded-2xl p-6">
        <h3 className="font-semibold mb-4">Tech stack</h3>
        <div className="flex flex-wrap gap-2">
          {["Python", "pandas", "NumPy", "matplotlib", "seaborn", "scikit-learn", "XGBoost", "React", "Backend API"].map(t => (
            <span key={t} className="rounded-full border border-border bg-secondary/50 px-3 py-1 text-xs">{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
