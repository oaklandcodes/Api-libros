import { z } from "zod";

export const upsertReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  text: z.string().max(1000).optional(),
  feeling: z.enum(["ASOMBRO", "REFLEXION", "MELANCOLIA", "TENSION", "PASION", "ALEGRIA", "TRANQUILIDAD", "MIEDO"]).optional(),
  visibility: z.enum(["PUBLIC", "FRIENDS_ONLY", "PRIVATE"]).default("PUBLIC"),
});

export type UpsertReviewDTO = z.infer<typeof upsertReviewSchema>;
