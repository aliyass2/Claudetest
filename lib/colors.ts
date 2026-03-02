import type { ChoreCategory, ChorePriority } from "./types";

export const CATEGORY_COLORS: Record<ChoreCategory, string> = {
  Cleaning: "bg-cyan-500 text-white border-cyan-600",
  Kitchen: "bg-yellow-400 text-yellow-950 border-yellow-500",
  Maintenance: "bg-orange-500 text-white border-orange-600",
  Admin: "bg-violet-600 text-white border-violet-700",
  Other: "bg-slate-500 text-white border-slate-600",
};

export const CATEGORY_DOT: Record<ChoreCategory, string> = {
  Cleaning: "bg-cyan-500",
  Kitchen: "bg-yellow-400",
  Maintenance: "bg-orange-500",
  Admin: "bg-violet-600",
  Other: "bg-slate-500",
};

export const PRIORITY_COLORS: Record<ChorePriority, string> = {
  High: "bg-rose-500 text-white border-rose-600",
  Medium: "bg-amber-400 text-amber-950 border-amber-500",
  Low: "bg-teal-500 text-white border-teal-600",
};

export const CATEGORY_HEX: Record<ChoreCategory, string> = {
  Cleaning: "#06b6d4",
  Kitchen: "#fbbf24",
  Maintenance: "#f97316",
  Admin: "#7c3aed",
  Other: "#94a3b8",
};

export const MEMBER_PALETTE = [
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#14b8a6", // teal
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#64748b", // slate
  "#6366f1", // indigo
];

export function pickMemberColor(index: number): string {
  return MEMBER_PALETTE[index % MEMBER_PALETTE.length];
}
