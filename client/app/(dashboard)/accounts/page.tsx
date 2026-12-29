"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  BookOpenText,
  Calendar,
  Wallet,
} from "lucide-react";
import { useAccounts } from "@/hooks/use-accounts";
import { useAllAccountsActivity } from "@/hooks/use-transfers";
import { ApiError } from "@/lib/api/errors";
import { getCurrencyAccent } from "@/lib/currency-theme";
import { cn, formatAmount, formatDateShort } from "@/lib/utils";
import type { Account, AccountTransfer } from "@/types/api";
import { AccountDetailSheet } from "@/components/accounts/account-detail-sheet";
import { CreateAccountDialog } from "@/components/accounts/create-account-dialog";
import { CopyId } from "@/components/shared/copy-id";
import { CurrencyBadge } from "@/components/shared/currency-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { TransferDetailSheet } from "@/components/transfers/transfer-detail-sheet";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function AccountsPage() {
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [selectedTransfer, setSelectedTransfer] =
    useState<AccountTransfer | null>(null);

  const {
    data: accounts = [],
    isLoading,
    isError,
    error,
  } = useAccounts();

  const { transfers } = useAllAccountsActivity(accounts);

  const uniqueCurrencies = Array.from(
    new Set(accounts.map((a) => a.Currency.toUpperCase()))
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Treasury"
        title="Accounts"
        description="Manage your multi-currency ledger accounts, inspect live balances, and drill into account-level activity."
        actions={<CreateAccountDialog existingAccounts={accounts} />}
      />

      {isError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Failed to load accounts</AlertTitle>
          <AlertDescription>
            {error instanceof ApiError
              ? error.message
              : "An unexpected error occurred."}
          </AlertDescription>
        </Alert>
      )}

      {/* Currency Summary Strip */}
      {!isLoading && accounts.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 rounded-xl border border-border bg-white px-5 py-3.5 text-[13px]">
          <div className="flex items-center gap-2">
            <span className="text-zinc-500">Total accounts</span>
            <span className="font-mono font-semibold text-zinc-950 tabular-nums">
              {accounts.length}
            </span>
          </div>
          <div className="hidden h-4 w-px bg-zinc-200 sm:block" />
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-zinc-500 mr-1">Active currencies</span>
            {uniqueCurrencies.map((cur) => (
              <CurrencyBadge key={cur} currency={cur} />
            ))}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[256px] rounded-xl" />
          ))}
        </div>
      ) : accounts.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="No accounts found"
          description="You haven't opened any currency accounts yet. Create your first account to receive and send transfers."
          action={
            <CreateAccountDialog
              existingAccounts={accounts}
              triggerLabel="Open First Account"
            />
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => {
            const accent = getCurrencyAccent(account.Currency);
            return (
              <Card
                key={account.ID}
                className="group flex flex-col justify-between overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_10px_28px_-10px_rgb(0_0_0/0.09)]"
              >
                <div className={cn("h-1.5 w-full", accent.bar)} />

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedAccount(account)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedAccount(account);
                    }
                  }}
                  className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                >
                  <CardHeader className="p-5 pb-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                          Account
                        </p>
                        <p className="mt-1 truncate font-mono text-[15px] font-semibold text-zinc-950 group-hover:underline underline-offset-4 decoration-zinc-300">
                          #{account.AccountName}
                        </p>
                      </div>
                      <CurrencyBadge currency={account.Currency} />
                    </div>
                  </CardHeader>

                  <CardContent className="p-5 pt-0 space-y-5">
                    <div>
                      <p className="text-[11px] font-medium text-zinc-400">
                        Available Balance
                      </p>
                      <p className="mt-1 text-3xl font-semibold tracking-[-0.035em] text-zinc-950 tabular-nums">
                        {formatAmount(account.Balance, account.Currency)}
                      </p>
                    </div>

                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="space-y-2.5 rounded-lg border border-zinc-100 bg-zinc-50/80 p-3 text-xs cursor-default"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-zinc-500">Account ID</span>
                        <CopyId value={account.ID} />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-zinc-500">
                          <Calendar className="h-3 w-3 text-zinc-400" />
                          Opened
                        </span>
                        <span className="font-medium text-zinc-800">
                          {formatDateShort(account.CreatedAt)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="gap-2 border-t border-zinc-100 bg-zinc-50/50 p-3.5 px-5">
                  <Button asChild size="sm" className="flex-1">
                    <Link href={`/transfers?from=${account.ID}`}>
                      Send
                      <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="flex-1"
                  >
                    <Link href={`/ledger?account=${account.ID}`}>
                      <BookOpenText className="h-3.5 w-3.5" />
                      Ledger
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setSelectedAccount(account)}
                    className="text-zinc-600 hover:text-zinc-950"
                  >
                    Details
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      <AccountDetailSheet
        account={selectedAccount}
        transfers={transfers}
        open={Boolean(selectedAccount)}
        onOpenChange={(open) => !open && setSelectedAccount(null)}
        onSelectTransfer={(tr) => setSelectedTransfer(tr)}
      />

      <TransferDetailSheet
        transfer={selectedTransfer}
        open={Boolean(selectedTransfer)}
        onOpenChange={(open) => !open && setSelectedTransfer(null)}
      />
    </div>
  );
}
