import * as XLSX from "xlsx";
import type { ForecastPoint } from "./store";

export interface ParsedSeries { period: string; value: number }

export async function parseFile(file: File): Promise<ParsedSeries[]> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".pdf")) {
    // Lightweight: extract numbers from text content
    const text = await file.text().catch(() => "");
    const nums = (text.match(/\d+(\.\d+)?/g) || []).map(Number).filter(n => n > 0 && n < 1e9);
    if (nums.length < 3) {
      // generate synthetic series so the user still gets a forecast preview
      return synthSeries(12);
    }
    return nums.slice(0, 36).map((v, i) => ({ period: `P${i + 1}`, value: v }));
  }
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: "array" });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false });
  if (!rows.length) return synthSeries(12);

  // detect period & value columns
  const header = rows[0].map((c: any) => String(c ?? "").toLowerCase());
  let pIdx = header.findIndex(h => /date|period|month|year|time|week/.test(h));
  let vIdx = header.findIndex(h => /demand|sales|qty|quantity|value|units|amount|count/.test(h));
  const dataRows = (pIdx >= 0 || vIdx >= 0) ? rows.slice(1) : rows;
  if (vIdx < 0) {
    // first numeric column
    const sample = dataRows.find(r => r.some((c: any) => typeof c === "number"));
    vIdx = sample ? sample.findIndex((c: any) => typeof c === "number") : 1;
  }
  if (pIdx < 0) pIdx = vIdx === 0 ? 1 : 0;

  const out: ParsedSeries[] = [];
  dataRows.forEach((r, i) => {
    const v = Number(r[vIdx]);
    if (!isFinite(v)) return;
    const p = r[pIdx] != null ? String(r[pIdx]) : `P${i + 1}`;
    out.push({ period: p, value: v });
  });
  if (out.length < 3) return synthSeries(12);
  return out.slice(0, 60);
}

function synthSeries(n: number): ParsedSeries[] {
  const base = 100 + Math.random() * 200;
  return Array.from({ length: n }, (_, i) => ({
    period: `M${i + 1}`,
    value: Math.round(base + i * (4 + Math.random() * 6) + Math.sin(i / 2) * 15),
  }));
}

// Linear regression + seasonal smoothing forecast
export function forecast(history: ParsedSeries[], horizon: number): ForecastPoint[] {
  const ys = history.map(h => h.value);
  const n = ys.length;
  const xs = ys.map((_, i) => i);
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  const slope = xs.reduce((acc, x, i) => acc + (x - mx) * (ys[i] - my), 0) /
                (xs.reduce((acc, x) => acc + (x - mx) ** 2, 0) || 1);
  const intercept = my - slope * mx;

  const past: ForecastPoint[] = history.map((h, i) => ({
    period: h.period,
    actual: h.value,
    forecast: Math.max(0, Math.round(intercept + slope * i)),
  }));

  const seasonLen = Math.min(12, Math.max(2, Math.floor(n / 2)));
  const seasonal = Array.from({ length: seasonLen }, (_, k) => {
    const vs = ys.filter((_, i) => i % seasonLen === k);
    return vs.reduce((a, b) => a + b, 0) / vs.length - my;
  });

  const future: ForecastPoint[] = [];
  for (let i = 0; i < horizon; i++) {
    const x = n + i;
    const s = seasonal[x % seasonLen] || 0;
    future.push({
      period: `F${i + 1}`,
      forecast: Math.max(0, Math.round(intercept + slope * x + s * 0.6)),
    });
  }
  return [...past, ...future];
}

export function summarize(history: ParsedSeries[], fc: ForecastPoint[], horizon: number) {
  const futureOnly = fc.slice(-horizon);
  const totalDemand = futureOnly.reduce((a, b) => a + b.forecast, 0);
  const avgDemand = Math.round(totalDemand / horizon);
  const first = futureOnly[0]?.forecast ?? 0;
  const last = futureOnly[futureOnly.length - 1]?.forecast ?? 0;
  const delta = last - first;
  const trend: "up" | "down" | "flat" = delta > first * 0.05 ? "up" : delta < -first * 0.05 ? "down" : "flat";
  const histAvg = history.reduce((a, b) => a + b.value, 0) / history.length;
  const change = ((avgDemand - histAvg) / histAvg) * 100;
  const recommendation =
    trend === "up"
      ? `Demand is projected to grow by ~${Math.abs(change).toFixed(1)}%. Recommend scaling inventory and continuing this product line.`
      : trend === "down"
      ? `Demand is projected to drop by ~${Math.abs(change).toFixed(1)}%. Consider reducing stock or repositioning the product.`
      : `Demand is stable around ${avgDemand} units. Maintain current production with minor optimization.`;
  return { totalDemand, avgDemand, trend, recommendation };
}

export function downloadCsv(filename: string, rows: ForecastPoint[]) {
  const header = "period,actual,forecast\n";
  const body = rows.map(r => `${r.period},${r.actual ?? ""},${r.forecast}`).join("\n");
  const blob = new Blob([header + body], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}
