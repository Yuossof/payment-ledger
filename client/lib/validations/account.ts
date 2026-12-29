import { z } from "zod";

export const SUPPORTED_CURRENCIES = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "JPY", name: "Japanese Yen" },
  { code: "CHF", name: "Swiss Franc" },
] as const;

export const createAccountSchema = z.object({
  accountName: z
    .string()
    .trim()
    .min(1, "Account name is required")
    .max(50, "Account name must be at most 50 characters"),
  currency: z
    .string()
    .trim()
    .min(1, "Currency is required")
    .max(50, "Currency must be at most 50 characters")
    .transform((val) => val.toUpperCase()),
});

export type CreateAccountFormValues = z.infer<typeof createAccountSchema>;
