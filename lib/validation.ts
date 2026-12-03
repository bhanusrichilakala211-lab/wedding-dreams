import { z } from "zod";
export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(10, "Use at least 10 characters").max(100),
  brideName: z.string().trim().min(1).max(60),
  groomName: z.string().trim().min(1).max(60),
  weddingDate: z.coerce.date().refine(d => d > new Date(Date.now() - 864e5), "Wedding date cannot be in the past"),
});
export const loginSchema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });
