import { z } from "zod";

const uuidRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const createTransferSchema = z
  .object({
    from_account_id: z
      .string()
      .trim()
      .regex(uuidRegex, "Please select a valid source account"),
    receiver_account_name: z
      .string()
      .trim()
      .min(1, "Destination account name is required")
      .max(50, "Account name must be at most 50 characters"),
    amount: z
      .number({ error: "Amount must be a whole number" })
      .int("Amount must be a whole integer")
      .positive("Amount must be greater than zero"),
  });

export type CreateTransferFormValues = z.infer<typeof createTransferSchema>;
