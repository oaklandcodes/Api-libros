import { z } from "zod";

export const externalBooksQuerySchema = z.object({
  query: z.string().trim().min(2, "El query debe tener al menos 2 caracteres")
});

export type ExternalBooksQueryDTO = z.infer<typeof externalBooksQuerySchema>;
