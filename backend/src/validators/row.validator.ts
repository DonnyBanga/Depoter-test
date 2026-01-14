import { z } from "zod";

export const rowSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.email("Invalid email"),
  phone: z.string().regex(/^\d{10}$/, "Phone must be 10 digits"),
  age: z.coerce.number().min(18, "Age must be at least 18"),
});