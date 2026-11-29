import { z } from "zod";

export const contactFieldLimits = { name: 100, email: 254, message: 4_000 };

export const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(contactFieldLimits.name)
    .regex(/^[^\p{Cc}\u2028\u2029]+$/u, "Name must be on one line"),
  email: z.string().trim().max(contactFieldLimits.email).pipe(z.email("Invalid email")),
  message: z.string().trim().min(1, "Message is required").max(contactFieldLimits.message),
});

export type ContactFormData = z.infer<typeof contactSchema>;
