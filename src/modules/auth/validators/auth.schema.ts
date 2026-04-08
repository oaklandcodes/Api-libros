import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "El nombre es obligatorio"),
  email: z.email("Email invalido").toLowerCase(),
  password: z
    .string()
    .min(8, "La contrasena debe tener al menos 8 caracteres")
    .regex(/[A-Z]/, "La contrasena debe tener una mayuscula")
    .regex(/[a-z]/, "La contrasena debe tener una minuscula")
    .regex(/[0-9]/, "La contrasena debe tener un numero")
});

export const loginSchema = z.object({
  email: z.email("Email invalido").toLowerCase(),
  password: z.string().min(1, "La contrasena es obligatoria")
});

export type RegisterDTO = z.infer<typeof registerSchema>;
export type LoginDTO = z.infer<typeof loginSchema>;
