import { z } from "zod";

export interface Book {
  id: string;
  title: string;
  author: string;
  publisher: string;
  year: number;
  genre: string;
  description?: string | null;
  pageCount?: number | null;
  createdAt: Date;
}

export const createBookSchema = z.object({
  title:       z.string().min(2, "El titulo es obligatorio"),
  author:      z.string().min(2, "El autor es obligatorio"),
  publisher:   z.string().min(2, "La editorial es obligatoria"),
  year:        z.number().int().min(1450, "Anio invalido").max(new Date().getFullYear()),
  genre:       z.string().min(2, "El genero es obligatorio"),
  description: z.string().optional().nullable(),
  pageCount:   z.number().int().positive().optional().nullable(),
});

export const updateBookSchema = createBookSchema.partial();

export type CreateBookDTO = z.infer<typeof createBookSchema>;
export type UpdateBookDTO = z.infer<typeof updateBookSchema>;