"use client";

import { useMemo } from "react";
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { transfersApi } from "@/lib/api/transfers";
import type { Account, AccountTransfer, CreateTransferPayload } from "@/types/api";
import { accountKeys } from "./use-accounts";

export const transferKeys = {
  all: ["transfers"] as const,
  byAccount: (accountId: string) =>
    [...transferKeys.all, "account", accountId] as const,
};

export function useAccountTransfers(accountId: string | null) {
  return useQuery({
    queryKey: transferKeys.byAccount(accountId ?? ""),
    queryFn: () => transfersApi.listAccountTransfers(accountId!),
    enabled: Boolean(accountId),
  });
}

export interface DerivedLedgerEntry {
  entryKey: string;
  transferId: string;
  accountId: string;
  accountName: string;
  counterpartyAccountId: string;
  counterpartyName: string;
  direction: "debit" | "credit";
  signedAmount: number;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
}

export function useAllAccountsActivity(accounts: Account[]) {
  const queries = useQueries({
    queries: accounts.map((acc) => ({
      queryKey: transferKeys.byAccount(acc.ID),
      queryFn: () => transfersApi.listAccountTransfers(acc.ID),
      enabled: accounts.length > 0,
    })),
  });

  const isLoading = queries.some((q) => q.isLoading);
  const isFetching = queries.some((q) => q.isFetching);
  const isError = queries.some((q) => q.isError);
  const firstError = queries.find((q) => q.error)?.error ?? null;

  const { transfers, ledgerEntries } = useMemo(() => {
    const transferMap = new Map<string, AccountTransfer>();
    const entries: DerivedLedgerEntry[] = [];

    accounts.forEach((account, index) => {
      const rows = queries[index]?.data ?? [];
      for (const tr of rows) {
        transferMap.set(tr.ID, tr);

        if (tr.FromAccountID === account.ID) {
          entries.push({
            entryKey: `${tr.ID}-${account.ID}-debit`,
            transferId: tr.ID,
            accountId: account.ID,
            accountName: account.AccountName,
            counterpartyAccountId: tr.ToAccountID,
            counterpartyName: tr.ReceiverName,
            direction: "debit",
            signedAmount: -tr.Amount,
            amount: tr.Amount,
            currency: tr.Currency,
            status: tr.Status,
            createdAt: tr.CreatedAt,
          });
        }
        if (tr.ToAccountID === account.ID) {
          entries.push({
            entryKey: `${tr.ID}-${account.ID}-credit`,
            transferId: tr.ID,
            accountId: account.ID,
            accountName: account.AccountName,
            counterpartyAccountId: tr.FromAccountID,
            counterpartyName: tr.SenderName,
            direction: "credit",
            signedAmount: tr.Amount,
            amount: tr.Amount,
            currency: tr.Currency,
            status: tr.Status,
            createdAt: tr.CreatedAt,
          });
        }
      }
    });

    const uniqueTransfers = Array.from(transferMap.values()).sort(
      (a, b) =>
        new Date(b.CreatedAt).getTime() - new Date(a.CreatedAt).getTime()
    );

    entries.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return { transfers: uniqueTransfers, ledgerEntries: entries };
  }, [accounts, queries]);

  return {
    transfers,
    ledgerEntries,
    isLoading,
    isFetching,
    isError,
    error: firstError,
    refetchAll: () => Promise.all(queries.map((q) => q.refetch())),
  };
}

export function useCreateTransfer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      payload,
      idempotencyKey,
    }: {
      payload: CreateTransferPayload;
      idempotencyKey: string;
    }) => transfersApi.createTransfer(payload, idempotencyKey),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: accountKeys.all });
      queryClient.invalidateQueries({ queryKey: transferKeys.all });
    },
  });
}
