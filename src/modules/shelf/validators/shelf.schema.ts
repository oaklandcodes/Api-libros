import { z } from "zod";

export const readingStatusSchema = z.enum(["TO_READ", "READING", "READ", "ABANDONED"]);

export const addShelfBookSchema = z.object({
  bookId: z.string().uuid("El id del libro no es valido"),
  status: readingStatusSchema.optional().default("TO_READ"),
});

export const updateShelfStatusSchema = z.object({
  status: readingStatusSchema
});

export type ReadingStatusDTO = z.infer<typeof readingStatusSchema>;
export type AddShelfBookDTO = z.infer<typeof addShelfBookSchema>;
export type UpdateShelfStatusDTO = z.infer<typeof updateShelfStatusSchema>;