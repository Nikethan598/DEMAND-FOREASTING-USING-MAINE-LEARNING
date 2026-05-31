import { useEffect, useState } from "react";

export interface ForecastPoint { period: string; actual?: number; forecast: number; }
export interface Project {
  id: string;
  name: string;
  fileName: string;
  product: string;
  createdAt: number;
  horizon: number;
  unit: string;
  history: { period: string; value: number }[];
  forecast: ForecastPoint[];
  totalDemand: number;
  avgDemand: number;
  trend: "up" | "down" | "flat";
  recommendation: string;
}

const KEY = "df_projects_v1";

export function getProjects(): Project[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
export function saveProjects(p: Project[]) {
  localStorage.setItem(KEY, JSON.stringify(p));
  window.dispatchEvent(new Event("df_projects_changed"));
}
export function addProject(p: Project) {
  const all = getProjects();
  all.unshift(p);
  saveProjects(all);
}
export function deleteProject(id: string) {
  saveProjects(getProjects().filter(p => p.id !== id));
}

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  useEffect(() => {
    setProjects(getProjects());
    const h = () => setProjects(getProjects());
    window.addEventListener("df_projects_changed", h);
    window.addEventListener("storage", h);
    return () => {
      window.removeEventListener("df_projects_changed", h);
      window.removeEventListener("storage", h);
    };
  }, []);
  return projects;
}
