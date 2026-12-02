import { z } from "zod";
import { SUBJECTS } from "./subjects";
import { strongPasswordSchema } from "./password";

export const nameField = z.string().trim().min(1, "Fyll i namn").max(120);
export const emailField = z.string().trim().email("Fyll i en giltig e-postadress").max(255);
export const phoneField = z
  .string()
  .trim()
  .min(5, "Fyll i telefonnummer")
  .max(40)
  .regex(/^[+0-9 ()-]+$/, "Fyll i ett giltigt telefonnummer")
  .refine((v) => v.replace(/\D/g, "").length >= 5, "Fyll i ett giltigt telefonnummer");
export const addressShape = {
  street_address: z.string().trim().min(1, "Fyll i gatuadress").max(200),
  postal_code: z
    .string()
    .trim()
    .regex(/^\d{3} ?\d{2}$/, "Postnummer ska innehålla fem siffror"),
  city: z.string().trim().min(1, "Fyll i ort").max(120),
};
export const contactShape = { full_name: nameField, email: emailField, phone: phoneField };
export const accountNameSchema = z
  .object({ firstName: nameField, lastName: nameField })
  .refine(({ firstName, lastName }) => `${firstName} ${lastName}`.length <= 120, {
    message: "För- och efternamn får tillsammans vara högst 120 tecken",
  });
export const schoolContactSchema = z.object({
  name: nameField,
  contact_person: nameField,
  email: emailField,
  phone: phoneField,
  ...addressShape,
});
export const substituteContactSchema = z.object({
  ...contactShape,
  subjects: z
    .array(z.string().refine((s) => SUBJECTS.some((subject) => subject === s), "Välj ett giltigt ämne"))
    .default([]),
  school_name: z.string().trim().max(120),
  graduation_year: z.number().int().min(1970).max(2100).nullable(),
  availability: z.string().trim().max(1000),
  email_only_available: z.boolean().default(false),
});
export const teacherRegistrationSchema = z.object({
  fullName: nameField,
  email: emailField.transform((v) => v.toLowerCase()),
  password: strongPasswordSchema,
  phone: phoneField,
  code: z.string().trim().min(1).max(40),
});
