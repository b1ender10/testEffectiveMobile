import { z } from "zod";

export const registerBodySchema = z.object({
  fullName: z.string().min(1, "ФИО обязательно"),
  dateOfBirth: z.coerce.date(),
  email: z.string().email(),
  password: z.string().min(8, "Пароль не короче 8 символов"),
});

export const loginBodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
