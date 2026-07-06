import { z } from "zod";

export const shareUpdateSchema = z.object({
  playerIds: z.array(z.string().min(1)).max(200),
});
