import { z } from "zod";

export const playbookSchema = z.object({
  name: z.string().trim().min(1, "Playbook name is required").max(100),
  description: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((v) => (v ? v : null)),
});
