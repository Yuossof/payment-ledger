import type {
  AccountTransfer,
  CreateTransferPayload,
  Transfer,
} from "@/types/api";
import { apiRequest } from "./client";

export const transfersApi = {
  listAccountTransfers: async (
    accountId: string
  ): Promise<AccountTransfer[]> => {
    const data = await apiRequest<AccountTransfer[] | null>(
      `/transfers/account/${encodeURIComponent(accountId)}`,
      { method: "GET" }
    );
    return data ?? [];
  },

  createTransfer: (payload: CreateTransferPayload, idempotencyKey: string) =>
    apiRequest<Transfer>("/transfers/", {
      method: "POST",
      body: payload,
      headers: {
        "Idempotency-Key": idempotencyKey,
      },
    }),
};
