import { z } from "zod";

const currentYear = new Date().getFullYear();

export const importBookSchema = z.object({
  title:         z.string().trim().min(2, "El titulo es obligatorio"),
  author:        z.string().trim().min(2).optional(),
  authors:       z.array(z.string().trim().min(1)).optional().default([]),
  publisher:     z.string().trim().optional(),
  year:          z.number().int().min(1450).max(currentYear).optional(),
  publishedDate: z.string().trim().optional(),
  genre:         z.string().trim().optional(),
  categories:    z.array(z.string().trim().min(1)).optional().default([]),
  description:   z.string().trim().optional().nullable(),
  pageCount:     z.number().int().positive().optional().nullable(),
});

export type ImportBookDTO = z.infer<typeof importBookSchema>;
