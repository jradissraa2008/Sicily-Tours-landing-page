import { z } from "zod";

export const tourEnquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(100, "Name must be less than 100 characters."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(255, "Email must be less than 255 characters."),
  preferredDate: z
    .string()
    .refine(
      (value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value),
      "Please choose a valid date.",
    ),
  guests: z.coerce
    .number()
    .int("Guests must be a whole number.")
    .min(1, "Add at least one guest.")
    .max(20, "For groups over 20, please mention the group size in your message."),
  tour: z.enum(["etna", "taormina", "siracusa", "custom"]),
  message: z
    .string()
    .trim()
    .max(1500, "Message must be less than 1500 characters.")
    .optional()
    .default(""),
  trap: z.string().max(200).optional().default(""),
});

export type TourEnquiryInput = z.infer<typeof tourEnquirySchema>;
