import { z } from "zod";

export const estimateItemSchema = z.object({
  productId: z.number().int().positive("Wybierz produkt lub usługę."),
  quantity: z.number().int().positive("Ilość musi być większa od zera."),
});

export const invoiceSchema = z
  .object({
    invoiceNumber: z
      .string()
      .trim()
      .min(1, "Podaj numer faktury.")
      .max(50, "Numer faktury jest za długi."),
    issueDate: z.iso.date("Podaj poprawną datę wystawienia."),
    dueDate: z.iso.date("Podaj poprawny termin płatności."),
  })
  .refine((data) => data.dueDate >= data.issueDate, {
    message: "Termin płatności nie może poprzedzać daty wystawienia.",
    path: ["dueDate"],
  });

export type InvoiceInput = z.infer<typeof invoiceSchema>;

