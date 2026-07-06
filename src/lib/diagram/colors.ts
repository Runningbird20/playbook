/** Default marker color by position group. */
export function colorForPosition(position: string): string {
  const pos = position.toUpperCase();
  if (pos === "QB") return "#dc2626"; // red
  if (["RB", "FB", "HB"].includes(pos)) return "#ea580c"; // orange
  if (pos === "WR") return "#2563eb"; // blue
  if (pos === "TE") return "#0d9488"; // teal
  if (["OL", "C", "G", "T", "OT", "OG"].includes(pos)) return "#475569"; // slate
  if (["DL", "DE", "DT", "NT", "LB", "MLB", "OLB"].includes(pos)) return "#7c3aed"; // violet
  if (["CB", "S", "FS", "SS", "DB"].includes(pos)) return "#9333ea"; // purple
  if (["K", "P", "LS"].includes(pos)) return "#16a34a"; // green
  return "#334155";
}

export const ROUTE_COLORS = ["#facc15", "#ffffff", "#38bdf8", "#fb7185", "#4ade80"];
