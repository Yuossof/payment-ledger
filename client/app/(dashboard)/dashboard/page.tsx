"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  BookOpenText,
  ChevronRight,
  Wallet,
} from "lucide-react";
import { useAccounts } from "@/hooks/use-accounts";
import { useProfile } from "@/hooks/use-auth";
import { useAllAccountsActivity } from "@/hooks/use-transfers";
import { ApiError } from "@/lib/api/errors";
import { getCurrencyAccent } from "@/lib/currency-theme";
import { cn, formatAmount, formatDateTime, truncateId } from "@/lib/utils";
import type { Account, AccountTransfer } from "@/types/api";
import { AccountDetailSheet } from "@/components/accounts/account-detail-sheet";
import { CreateAccountDialog } from "@/components/accounts/create-account-dialog";
import { MOTION_EASE } from "@/components/motion/primitives";
import { CurrencyBadge } from "@/components/shared/currency-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { TransferDetailSheet } from "@/components/transfers/transfer-detail-sheet";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const { data: user } = useProfile();
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [selectedTransfer, setSelectedTransfer] =
    useState<AccountTransfer | null>(null);

  const {
    data: accounts = [],
    isLoading: accountsLoading,
    isError: accountsError,
    error: accountsErrObj,
  } = useAccounts();

  const {
    transfers,
    ledgerEntries,
    isLoading: activityLoading,
  } = useAllAccountsActivity(accounts);

  const balancesByCurrency = useMemo(
    () =>
      accounts.reduce<Record<string, number>>((acc, account) => {
        const code = account.Currency.toUpperCase();
        acc[code] = (acc[code] ?? 0) + account.Balance;
        return acc;
      }, {}),
    [accounts]
  );

  const currencyEntries = Object.entries(balancesByCurrency);
  const totalUnitVolume = currencyEntries.reduce(
    (sum, [, bal]) => sum + Math.max(0, bal),
    0
  );

  const flowStats = useMemo(() => {
    let credits = 0;
    let debits = 0;
    for (const e of ledgerEntries) {
      if (e.direction === "credit") credits += 1;
      else debits += 1;
    }
    const total = credits + debits;
    return {
      credits,
      debits,
      creditPct: total > 0 ? Math.round((credits / total) * 100) : 50,
    };
  }, [ledgerEntries]);

  const recentTransfers = transfers.slice(0, 5);
  const recentLedger = ledgerEntries.slice(0, 5);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title={`Welcome back${user?.Username ? `, ${user.Username}` : ""}`}
        description="Real-time view of your multi-currency accounts, balances, and immutable ledger activity."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/transfers">
                <ArrowLeftRight className="h-4 w-4 text-zinc-600" />
                Transfer
              </Link>
            </Button>
            <CreateAccountDialog existingAccounts={accounts} />
          </>
        }
      />

      {accountsError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Unable to load accounts</AlertTitle>
          <AlertDescription>
            {accountsErrObj instanceof ApiError
              ? accountsErrObj.message
              : "An error occurred while fetching your accounts."}
          </AlertDescription>
        </Alert>
      )}

      {/* KPI Band */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Obsidian Balance Card with subtle emerald & amber aura */}
        <div className="relative overflow-hidden sm:col-span-2 lg:col-span-1 flex flex-col justify-between rounded-xl border border-zinc-900 bg-zinc-950 p-5 text-white bg-ledger-grid shadow-[0_8px_28px_-10px_rgb(0_0_0/0.35)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/20 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 -left-10 h-28 w-28 rounded-full bg-amber-500/15 blur-2xl"
          />

          <div className="relative z-10 flex items-center justify-between">
            <span className="text-[12px] font-medium text-zinc-300">
              Total Balance
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-emerald-400">
              <Wallet className="h-3.5 w-3.5" />
            </span>
          </div>

          <div className="relative z-10 mt-5">
            {accountsLoading ? (
              <div className="h-8 w-32 rounded-md bg-zinc-800 animate-pulse" />
            ) : currencyEntries.length === 0 ? (
              <div className="text-2xl font-semibold tracking-tight text-zinc-500 tabular-nums">
                —
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-2xl font-semibold tracking-[-0.03em] text-white tabular-nums xl:text-[26px]">
                  {formatAmount(currencyEntries[0][1], currencyEntries[0][0])}
                </div>
                {currencyEntries.length > 1 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {currencyEntries.slice(1).map(([cur, bal]) => {
                      const accent = getCurrencyAccent(cur);
                      return (
                        <span
                          key={cur}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.07] px-2 py-0.5 font-mono text-[10px] text-zinc-200 tabular-nums"
                        >
                          <span
                            className={cn("h-1.5 w-1.5 rounded-full", accent.dot)}
                          />
                          {formatAmount(bal, cur)}
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <p className="flex items-center gap-1.5 font-mono text-[11px] text-zinc-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    {currencyEntries[0][0]} · Primary currency
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <Card className="flex flex-col justify-between transition-all duration-150 hover:border-zinc-300">
          <CardHeader className="p-5 pb-2">
            <CardDescription className="flex items-center justify-between text-[12px] font-medium text-zinc-500">
              <span>Active Accounts</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-amber-200/80 bg-amber-50 font-mono text-[10px] font-semibold text-amber-700">
                FX
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-2">
            {accountsLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 tabular-nums xl:text-[26px]">
                  {accounts.length}
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  {currencyEntries.length === 1
                    ? "1 currency active"
                    : `${currencyEntries.length} currencies active`}
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between transition-all duration-150 hover:border-zinc-300">
          <CardHeader className="p-5 pb-2">
            <CardDescription className="flex items-center justify-between text-[12px] font-medium text-zinc-500">
              <span>Transfers</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-200/80 bg-emerald-50 text-emerald-700">
                <ArrowLeftRight className="h-3.5 w-3.5" />
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-2">
            {accountsLoading || activityLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 tabular-nums xl:text-[26px]">
                  {transfers.length}
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  Across all accounts
                </p>
              </>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between transition-all duration-150 hover:border-zinc-300">
          <CardHeader className="p-5 pb-2">
            <CardDescription className="flex items-center justify-between text-[12px] font-medium text-zinc-500">
              <span>Ledger Entries</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200/80 bg-rose-50 text-rose-700">
                <BookOpenText className="h-3.5 w-3.5" />
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5 pt-2">
            {accountsLoading || activityLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <>
                <div className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 tabular-nums xl:text-[26px]">
                  {ledgerEntries.length}
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  <span className="font-medium text-emerald-700">
                    {flowStats.credits} credits
                  </span>{" "}
                  · {flowStats.debits} debits
                </p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Real-data Visual Breakdown Bar (shown when accounts or entries exist) */}
      {!accountsLoading &&
        (currencyEntries.length > 0 || ledgerEntries.length > 0) && (
          <div className="grid gap-4 lg:grid-cols-12">
            {currencyEntries.length > 0 && (
              <Card className="lg:col-span-7 p-5">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <p className="text-[13px] font-semibold tracking-[-0.01em] text-zinc-950">
                      Currency Mix
                    </p>
                    <p className="text-xs text-zinc-500">
                      Nominal balance units by currency
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-zinc-400">
                    {currencyEntries.length}{" "}
                    {currencyEntries.length === 1 ? "CURRENCY" : "CURRENCIES"}
                  </span>
                </div>

                <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                  {totalUnitVolume > 0 ? (
                    currencyEntries.map(([cur, bal], idx) => {
                      const pct = Math.max(
                        4,
                        (Math.max(0, bal) / totalUnitVolume) * 100
                      );
                      const accent = getCurrencyAccent(cur);
                      return (
                        <motion.div
                          key={cur}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: 0.45,
                            delay: idx * 0.05,
                            ease: MOTION_EASE,
                          }}
                          style={{ width: `${pct}%`, transformOrigin: "left" }}
                          className={cn(
                            "h-full first:rounded-l-full last:rounded-r-full border-r border-white/60 last:border-r-0",
                            accent.bar
                          )}
                          title={`${cur}: ${formatAmount(bal, cur)}`}
                        />
                      );
                    })
                  ) : (
                    <div className="h-full w-full bg-zinc-200" />
                  )}
                </div>

                <div className="mt-3.5 flex flex-wrap gap-x-5 gap-y-2">
                  {currencyEntries.map(([cur, bal]) => {
                    const accent = getCurrencyAccent(cur);
                    return (
                      <div
                        key={cur}
                        className="flex items-center gap-2 text-xs"
                      >
                        <span
                          className={cn("h-2 w-2 rounded-full", accent.dot)}
                        />
                        <span className="font-mono font-medium text-zinc-700">
                          {cur}
                        </span>
                        <span className="font-mono text-zinc-500 tabular-nums">
                          {formatAmount(bal, cur)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </Card>
            )}

            <Card
              className={cn(
                "p-5",
                currencyEntries.length > 0 ? "lg:col-span-5" : "lg:col-span-12"
              )}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div>
                  <p className="text-[13px] font-semibold tracking-[-0.01em] text-zinc-950">
                    Posting Balance
                  </p>
                  <p className="text-xs text-zinc-500">
                    Credit vs. debit ratio across ledger
                  </p>
                </div>
                <span className="font-mono text-[11px] text-zinc-400 tabular-nums">
                  {ledgerEntries.length} TOTAL
                </span>
              </div>

              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-100">
                {ledgerEntries.length > 0 ? (
                  <>
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.45, ease: MOTION_EASE }}
                      style={{
                        width: `${flowStats.creditPct}%`,
                        transformOrigin: "left",
                      }}
                      className="h-full bg-emerald-500 border-r border-white/60"
                    />
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: 0.45,
                        delay: 0.05,
                        ease: MOTION_EASE,
                      }}
                      style={{
                        width: `${100 - flowStats.creditPct}%`,
                        transformOrigin: "left",
                      }}
                      className="h-full bg-amber-500"
                    />
                  </>
                ) : (
                  <div className="h-full w-full bg-zinc-200" />
                )}
              </div>

              <div className="mt-3.5 flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-zinc-600">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Credits{" "}
                  <span className="font-mono font-semibold text-zinc-950 tabular-nums">
                    {flowStats.credits}
                  </span>
                </span>
                <span className="flex items-center gap-2 text-zinc-600">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Debits{" "}
                  <span className="font-mono font-semibold text-zinc-950 tabular-nums">
                    {flowStats.debits}
                  </span>
                </span>
              </div>
            </Card>
          </div>
        )}

      {/* Accounts Section */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-zinc-950">
              Your Accounts
            </h3>
            {!accountsLoading && accounts.length > 0 && (
              <span className="rounded-full bg-zinc-200/70 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-700 tabular-nums">
                {accounts.length}
              </span>
            )}
          </div>
          <Link
            href="/accounts"
            className="group inline-flex items-center gap-1 text-[13px] font-medium text-zinc-600 transition-colors hover:text-zinc-950"
          >
            View all
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {accountsLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-[140px] rounded-xl" />
            ))}
          </div>
        ) : accounts.length === 0 ? (
          <EmptyState
            icon={Wallet}
            title="No accounts yet"
            description="Create your first currency account to start holding balances and executing transfers."
            action={<CreateAccountDialog existingAccounts={accounts} />}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {accounts.slice(0, 6).map((acc) => {
              const accent = getCurrencyAccent(acc.Currency);
              return (
                <Card
                  key={acc.ID}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedAccount(acc)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedAccount(acc);
                    }
                  }}
                  className="group relative overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_8px_24px_-8px_rgb(0_0_0/0.09)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className={cn("h-1 w-full", accent.bar)} />
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[11px] font-medium text-zinc-500">
                          #{acc.AccountName}
                        </p>
                        <p className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-zinc-950 tabular-nums">
                          {formatAmount(acc.Balance, acc.Currency)}
                        </p>
                      </div>
                      <CurrencyBadge currency={acc.Currency} />
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs">
                      <span className="font-mono text-zinc-400">
                        {truncateId(acc.ID)}
                      </span>
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/transfers?from=${acc.ID}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-0.5 font-medium text-zinc-900 hover:text-emerald-700 transition-colors"
                        >
                          Send
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                        <ChevronRight className="h-3.5 w-3.5 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-600" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Activity Split */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-start justify-between border-b border-zinc-100 pb-4">
            <div className="space-y-1">
              <CardTitle>Recent Transfers</CardTitle>
              <CardDescription>Latest fund movements</CardDescription>
            </div>
            <Link
              href="/transfers"
              className="group inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-950"
            >
              View all
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {accountsLoading || activityLoading ? (
              <div className="space-y-2.5 p-5">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            ) : recentTransfers.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={ArrowLeftRight}
                  title="No transfers yet"
                  description="Transfers between accounts will appear here once initiated."
                />
              </div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {recentTransfers.map((tr) => (
                  <button
                    key={tr.ID}
                    type="button"
                    onClick={() => setSelectedTransfer(tr)}
                    className="group flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-zinc-50/90 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 truncate text-[13px] font-medium text-zinc-950">
                        <span className="font-mono">#{tr.SenderName}</span>
                        <ArrowRight className="h-3 w-3 text-emerald-600 shrink-0" />
                        <span className="font-mono truncate">
                          #{tr.ReceiverName}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        {formatDateTime(tr.CreatedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <StatusBadge status={tr.Status} />
                      <span className="font-mono text-[13px] font-semibold text-zinc-950 tabular-nums">
                        {formatAmount(tr.Amount, tr.Currency)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="flex flex-row items-start justify-between border-b border-zinc-100 pb-4">
            <div className="space-y-1">
              <CardTitle>Recent Ledger Activity</CardTitle>
              <CardDescription>
                Account-level debits &amp; credits
              </CardDescription>
            </div>
            <Link
              href="/ledger"
              className="group inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-950"
            >
              Full ledger
              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {accountsLoading || activityLoading ? (
              <div className="space-y-2.5 p-5">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            ) : recentLedger.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={BookOpenText}
                  title="No ledger activity"
                  description="Debit and credit postings are recorded automatically when transfers occur."
                />
              </div>
            ) : (
              <div className="divide-y divide-zinc-100">
                {recentLedger.map((entry) => {
                  const isCredit = entry.direction === "credit";
                  const matchingTransfer =
                    transfers.find((t) => t.ID === entry.transferId) ?? null;
                  return (
                    <button
                      key={entry.entryKey}
                      type="button"
                      onClick={() =>
                        matchingTransfer && setSelectedTransfer(matchingTransfer)
                      }
                      className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left transition-colors hover:bg-zinc-50/90 cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={cn(
                            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border",
                            isCredit
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-amber-200/80 bg-amber-50/80 text-amber-700"
                          )}
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="h-3.5 w-3.5" />
                          ) : (
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-zinc-950">
                            {isCredit ? "Received in" : "Sent from"}{" "}
                            <span className="font-mono">
                              #{entry.accountName}
                            </span>
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                            {isCredit ? "From" : "To"} #{entry.counterpartyName}{" "}
                            · {formatDateTime(entry.createdAt)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "font-mono text-[13px] font-semibold tabular-nums shrink-0",
                          isCredit ? "text-emerald-700" : "text-zinc-950"
                        )}
                      >
                        {isCredit ? "+" : "−"}
                        {formatAmount(entry.amount, entry.currency)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Slide-over Detail Sheets */}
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
