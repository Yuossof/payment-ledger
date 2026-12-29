import type { Account, CreateAccountPayload } from "@/types/api";
import { apiRequest } from "./client";
import { ApiError } from "./errors";

export const accountsApi = {
  listUserAccounts: async (): Promise<Account[]> => {
    try {
      const data = await apiRequest<Account[] | null>("/accounts/user", {
        method: "GET",
      });
      return data ?? [];
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.status === 404 &&
        error.code === "NO_ACCOUNTS_FOUND"
      ) {
        return [];
      }
      throw error;
    }
  },

  createAccount: (payload: CreateAccountPayload) =>
    apiRequest<Account>("/accounts/", {
      method: "POST",
      body: payload,
    }),
};
