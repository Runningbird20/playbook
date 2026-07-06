import { z } from "zod";

const markerSchema = z.object({
  id: z.string().min(1),
  playerId: z.string().min(1),
  x: z.number(),
  y: z.number(),
  label: z.string().max(60),
  color: z.string().max(30).optional(),
});

const routeSchema = z.object({
  id: z.string().min(1),
  markerId: z.string().min(1),
  points: z.array(z.number()).min(4),
  style: z.enum(["solid", "dashed"]),
  color: z.string().max(30),
  arrow: z.boolean(),
});

export const diagramSchema = z.object({
  version: z.literal(1),
  field: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
  }),
  markers: z.array(markerSchema).max(50),
  routes: z.array(routeSchema).max(100),
});

export const playCreateSchema = z.object({
  name: z.string().trim().min(1, "Play name is required").max(100),
  notes: z
    .string()
    .trim()
    .max(1000)
    .optional()
    .transform((v) => (v ? v : null)),
});

export const playUpdateSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  notes: z
    .string()
    .trim()
    .max(1000)
    .nullable()
    .optional()
    .transform((v) => (v === "" ? null : v)),
  diagramData: diagramSchema.optional(),
  order: z.number().int().min(0).optional(),
});
