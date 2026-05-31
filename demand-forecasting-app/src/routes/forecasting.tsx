import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Upload, FileSpreadsheet, Download, Loader2, TrendingUp, TrendingDown, Minus, Save, Sparkles } from "lucide-react";
import { parseFile, forecast, summarize, downloadCsv, type ParsedSeries } from "@/lib/forecast";
import { addProject, useProjects, type Project } from "@/lib/store";
import { toast, Toaster } from "sonner";
import {
  ResponsiveContainer, ComposedChart, Line, Area, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";

export const Route = createFileRoute("/forecasting")({
  head: () => ({ meta: [{ title: "Forecasting — Demand.AI" }] }),
  component: Forecasting,
});

function Forecasting() {
  const projects = useProjects();
  const [file, setFile] = useState<File | null>(null);
  const [projectName, setProjectName] = useState("");
  const [product, setProduct] = useState("");
  const [horizon, setHorizon] = useState(6);
  const [unit, setUnit] = useState<"weeks" | "months" | "quarters">("months");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<ParsedSeries[]>([]);
  const [result, setResult] = useState<Project | null>(null);
  const [selectedExisting, setSelectedExisting] = useState<string>("");

  async function handleRun() {
    if (!file && !selectedExisting) { toast.error("Upload a file or select a saved project"); return; }
    if (!projectName.trim() && !selectedExisting) { toast.error("Name your project"); return; }
    setLoading(true);
    try {
      let series: ParsedSeries[];
      let name = projectName;
      let fname = file?.name || "";
      let prod = product || "Unspecified product";

      if (selectedExisting) {
        const p = projects.find(pp => pp.id === selectedExisting)!;
        series = p.history;
        name = p.name; fname = p.fileName; prod = p.product;
      } else {
        series = await parseFile(file!);
      }
      setHistory(series);
      const fc = forecast(series, horizon);
      const sum = summarize(series, fc, horizon);
      const proj: Project = {
        id: crypto.randomUUID(),
        name, fileName: fname, product: prod,
        createdAt: Date.now(),
        horizon, unit,
        history: series, forecast: fc,
        ...sum,
      };
      setResult(proj);
      toast.success("Forecast generated");
    } catch (e: any) {
      toast.error(e?.message || "Failed to parse file");
    } finally { setLoading(false); }
  }

  function handleSave() {
    if (!result) return;
    addProject(result);
    toast.success(`Saved "${result.name}" to Projects`);
  }

  const TrendIcon = result?.trend === "up" ? TrendingUp : result?.trend === "down" ? TrendingDown : Minus;
  const trendColor = result?.trend === "up" ? "text-emerald-400" : result?.trend === "down" ? "text-rose-400" : "text-muted-foreground";

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl">
      <Toaster theme="dark" position="top-right" />
      <div>
        <h1 className="text-3xl md:text-4xl font-bold">Demand <span className="text-gradient">Forecasting</span></h1>
        <p className="text-muted-foreground mt-2">Upload sales data, choose a horizon, and let the model project demand.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6 lg:col-span-2 space-y-5">
          <div>
            <label className="text-xs uppercase tracking-wide text-muted-foreground">Upload data</label>
            <label className="mt-2 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-secondary/30 px-4 py-8 cursor-pointer hover:border-primary transition">
              <Upload className="size-6 text-primary" />
              <span className="text-sm font-medium">{file ? file.name : "Drop CSV, Excel or PDF"}</span>
              <span className="text-xs text-muted-foreground">.csv, .xlsx, .xls, .pdf</span>
              <input type="file" accept=".csv,.xlsx,.xls,.pdf" className="hidden"
                onChange={e => { const f = e.target.files?.[0]; if (f) { setFile(f); setSelectedExisting(""); }}} />
            </label>
          </div>

          {projects.length > 0 && (
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground">Or re-run a saved project</label>
              <select value={selectedExisting} onChange={e => setSelectedExisting(e.target.value)}
                className="mt-2 w-full rounded-lg bg-input/40 border border-border px-3 py-2 text-sm">
                <option value="">— None —</option>
                {projects.map(p => <option key={p.id} value={p.id}>{p.name} · {p.product}</option>)}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="text-xs uppercase tracking-wide text-muted-foreground">Project name</label>
              <input value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="Q4 Beverages Forecast"
                className="mt-2 w-full rounded-lg bg-input/40 border border-border px-3 py-2 text-sm" />
            </div>
            <div className="col-span-2">
              <label className="text-xs uppercase tracking-wide text-muted-foreground">Product / SKU</label>
              <input value={product} onChange={e => setProduct(e.target.value)} placeholder="e.g. Acme Cola 500ml"
                className="mt-2 w-full rounded-lg bg-input/40 border border-border px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground">Horizon</label>
              <input type="number" min={1} max={36} value={horizon} onChange={e => setHorizon(Number(e.target.value) || 1)}
                className="mt-2 w-full rounded-lg bg-input/40 border border-border px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-wide text-muted-foreground">Period</label>
              <select value={unit} onChange={e => setUnit(e.target.value as any)}
                className="mt-2 w-full rounded-lg bg-input/40 border border-border px-3 py-2 text-sm">
                <option value="weeks">Weeks</option>
                <option value="months">Months</option>
                <option value="quarters">Quarters</option>
              </select>
            </div>
          </div>

          <button onClick={handleRun} disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-primary-foreground glow disabled:opacity-60"
            style={{ background: "var(--gradient-primary)" }}>
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
            {loading ? "Forecasting…" : "Run Forecast"}
          </button>
        </motion.div>

        <div className="lg:col-span-3 space-y-6">
          <AnimatePresence mode="wait">
            {!result ? (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="glass-card rounded-2xl p-10 text-center min-h-[400px] flex flex-col items-center justify-center">
                <FileSpreadsheet className="size-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Your forecast and visualizations will appear here.</p>
              </motion.div>
            ) : (
              <motion.div key="res" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { l: "Total demand", v: result.totalDemand.toLocaleString() },
                    { l: "Avg / period", v: result.avgDemand.toLocaleString() },
                    { l: "Horizon", v: `${result.horizon} ${result.unit}` },
                    { l: "Trend", v: result.trend.toUpperCase(), trend: true },
                  ].map(s => (
                    <div key={s.l} className="glass-card rounded-xl p-4">
                      <div className="text-xs text-muted-foreground">{s.l}</div>
                      <div className={`text-xl font-bold mt-1 flex items-center gap-1.5 ${s.trend ? trendColor : ""}`}>
                        {s.trend && <TrendIcon className="size-4" />}{s.v}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="glass-card rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold">Actual vs Forecast — {result.product}</h3>
                    <div className="flex gap-2">
                      <button onClick={() => downloadCsv(`${result.name}-forecast.csv`, result.forecast)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs hover:bg-secondary">
                        <Download className="size-3.5" /> CSV
                      </button>
                      <button onClick={handleSave}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-primary-foreground"
                        style={{ background: "var(--gradient-primary)" }}>
                        <Save className="size-3.5" /> Save project
                      </button>
                    </div>
                  </div>
                  <div className="h-80">
                    <ResponsiveContainer>
                      <ComposedChart data={result.forecast}>
                        <defs>
                          <linearGradient id="fa" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--color-chart-2)" stopOpacity={0.4} />
                            <stop offset="100%" stopColor="var(--color-chart-2)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                        <XAxis dataKey="period" stroke="var(--color-muted-foreground)" fontSize={11} />
                        <YAxis stroke="var(--color-muted-foreground)" fontSize={11} />
                        <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 12 }} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Bar dataKey="actual" fill="var(--color-chart-1)" name="Historical" radius={[4, 4, 0, 0]} />
                        <Area type="monotone" dataKey="forecast" stroke="var(--color-chart-2)" fill="url(#fa)" strokeWidth={2} name="Forecast" />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-6">
                  <h3 className="font-semibold mb-2">Interpretation</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{result.recommendation}</p>
                  <div className="mt-4 grid sm:grid-cols-2 gap-3 text-sm">
                    <div className="rounded-lg bg-secondary/40 p-3">
                      <div className="text-xs text-muted-foreground">Decision</div>
                      <div className="font-medium mt-1">
                        {result.trend === "down" ? "Discontinue / re-evaluate product" : "Continue & scale production"}
                      </div>
                    </div>
                    <div className="rounded-lg bg-secondary/40 p-3">
                      <div className="text-xs text-muted-foreground">Model</div>
                      <div className="font-medium mt-1">Linear regression + seasonal smoothing</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
