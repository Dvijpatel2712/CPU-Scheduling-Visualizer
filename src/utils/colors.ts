// ============================================================
// Process Color Palette
// ============================================================
// Provides consistent colors per PID across all views
// (Gantt chart, ready queue, CPU view, metrics).
// ============================================================

const COLORS = [
  '#6366f1', // indigo
  '#f43f5e', // rose
  '#10b981', // emerald
  '#f59e0b', // amber
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#84cc16', // lime
  '#ef4444', // red
  '#14b8a6', // teal
  '#a855f7', // purple
  '#f97316', // orange
  '#3b82f6', // blue
  '#22c55e', // green
  '#e11d48', // rose-600
  '#0ea5e9', // sky
];

const BG_COLORS = [
  '#eef2ff', // indigo-50
  '#fff1f2', // rose-50
  '#ecfdf5', // emerald-50
  '#fffbeb', // amber-50
  '#f5f3ff', // violet-50
  '#ecfeff', // cyan-50
  '#fdf2f8', // pink-50
  '#f7fee7', // lime-50
  '#fef2f2', // red-50
  '#f0fdfa', // teal-50
  '#faf5ff', // purple-50
  '#fff7ed', // orange-50
  '#eff6ff', // blue-50
  '#f0fdf4', // green-50
  '#fff1f2', // rose-50
  '#f0f9ff', // sky-50
];

const colorMap = new Map<string, number>();

export function getProcessColor(pid: string): string {
  if (!colorMap.has(pid)) {
    colorMap.set(pid, colorMap.size % COLORS.length);
  }
  return COLORS[colorMap.get(pid)!];
}

export function getProcessBgColor(pid: string): string {
  if (!colorMap.has(pid)) {
    colorMap.set(pid, colorMap.size % BG_COLORS.length);
  }
  return BG_COLORS[colorMap.get(pid)!];
}

export function resetColors(): void {
  colorMap.clear();
}

export const IDLE_COLOR = '#94a3b8'; // slate-400
export const IDLE_BG_COLOR = '#f1f5f9'; // slate-100
