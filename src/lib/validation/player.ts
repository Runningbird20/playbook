import { z } from "zod";

export const playerSchema = z.object({
  name: z.string().trim().min(1, "Player name is required").max(100),
  jerseyNumber: z
    .union([z.number().int().min(0).max(999), z.nan(), z.null()])
    .optional()
    .transform((v) => (typeof v === "number" && !Number.isNaN(v) ? v : null)),
  position: z.string().trim().min(1, "Position is required").max(30),
});

/** Suggested football positions for the roster form datalist. */
export const FOOTBALL_POSITIONS = [
  "QB",
  "RB",
  "FB",
  "WR",
  "TE",
  "OL",
  "C",
  "G",
  "T",
  "DL",
  "DE",
  "DT",
  "LB",
  "CB",
  "S",
  "K",
  "P",
] as const;
