"use client";

import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpenText,
  Calendar,
  Hash,
  Wallet,
} from "lucide-react";
import type { Account, AccountTransfer } from "@/types/api";
import { getCurrencyAccent } from "@/lib/currency-theme";
import { cn, formatAmount, formatDateShort, formatDateTime } from "@/lib/utils";
import { CopyId } from "@/components/shared/copy-id";
import { CurrencyBadge } from "@/components/shared/currency-badge";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface AccountDetailSheetProps {
  account: Account | null;
  transfers?: AccountTransfer[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectTransfer?: (transfer: AccountTransfer) => void;
}

export function AccountDetailSheet({
  account,
  transfers = [],
  open,
  onOpenChange,
  onSelectTransfer,
}: AccountDetailSheetProps) {
  const accountTransfers = account
    ? transfers
        .filter(
          (t) =>
            t.FromAccountID === account.ID || t.ToAccountID === account.ID
        )
        .slice(0, 6)
    : [];

  const accent = account ? getCurrencyAccent(account.Currency) : null;

  return (
    <Sheet open={open && Boolean(account)} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="p-0">
        {account && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2 mb-1">
                <div className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-700">
                  <Wallet className="h-3.5 w-3.5" />
                </div>
                <CurrencyBadge currency={account.Currency} />
              </div>
              <SheetTitle>#{account.AccountName}</SheetTitle>
              <SheetDescription>
                Multi-currency ledger account details
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Rich Obsidian Balance Display with subtle emerald aura */}
              <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 p-5 text-white bg-ledger-grid">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-emerald-500/15 blur-2xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-amber-500/10 blur-2xl"
                />
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                      Available Balance
                    </p>
                    {accent && (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-zinc-300">
                        <span
                          className={cn("h-1.5 w-1.5 rounded-full", accent.dot)}
                        />
                        {account.Currency.toUpperCase()}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] tabular-nums">
                    {formatAmount(account.Balance, account.Currency)}
                  </p>
                </div>
              </div>

              {/* Metadata */}
              <div className="space-y-3">
                <h4 className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                  Account Metadata
                </h4>
                <div className="divide-y divide-zinc-100 rounded-xl border border-border bg-white">
                  <div className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]">
                    <span className="flex items-center gap-2 text-zinc-500">
                      <Hash className="h-3.5 w-3.5" />
                      Account Name
                    </span>
                    <span className="font-mono font-medium text-zinc-950">
                      {account.AccountName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]">
                    <span className="text-zinc-500 shrink-0">Account ID</span>
                    <CopyId value={account.ID} />
                  </div>
                  <div className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]">
                    <span className="text-zinc-500 shrink-0">Owner ID</span>
                    <CopyId value={account.OwnerID} />
                  </div>
                  <div className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]">
                    <span className="flex items-center gap-2 text-zinc-500">
                      <Calendar className="h-3.5 w-3.5" />
                      Opened
                    </span>
                    <span className="font-medium text-zinc-950">
                      {formatDateShort(account.CreatedAt)}
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Recent Activity */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                    Recent Activity
                  </h4>
                  <Link
                    href={`/ledger?account=${account.ID}`}
                    onClick={() => onOpenChange(false)}
                    className="text-xs font-medium text-zinc-600 hover:text-zinc-950 hover:underline underline-offset-4"
                  >
                    Full ledger
                  </Link>
                </div>

                {accountTransfers.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/70 px-4 py-6 text-center text-[13px] text-zinc-500">
                    No transfers recorded for this account yet.
                  </p>
                ) : (
                  <div className="divide-y divide-zinc-100 rounded-xl border border-border bg-white overflow-hidden">
                    {accountTransfers.map((tr) => {
                      const isIncoming = tr.ToAccountID === account.ID;
                      return (
                        <button
                          key={tr.ID}
                          type="button"
                          onClick={() => {
                            if (onSelectTransfer) {
                              onOpenChange(false);
                              onSelectTransfer(tr);
                            }
                          }}
                          className={cn(
                            "flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors",
                            onSelectTransfer
                              ? "hover:bg-zinc-50 cursor-pointer"
                              : "cursor-default"
                          )}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={cn(
                                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border",
                                isIncoming
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                  : "border-amber-200/80 bg-amber-50/80 text-amber-700"
                              )}
                            >
                              {isIncoming ? (
                                <ArrowDownLeft className="h-3.5 w-3.5" />
                              ) : (
                                <ArrowUpRight className="h-3.5 w-3.5" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-medium text-zinc-900">
                                {isIncoming ? "From" : "To"} #
                                {isIncoming ? tr.SenderName : tr.ReceiverName}
                              </p>
                              <p className="text-[11px] text-zinc-500">
                                {formatDateTime(tr.CreatedAt)}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span
                              className={cn(
                                "font-mono text-[13px] font-semibold tabular-nums",
                                isIncoming
                                  ? "text-emerald-700"
                                  : "text-zinc-950"
                              )}
                            >
                              {isIncoming ? "+" : "−"}
                              {formatAmount(tr.Amount, tr.Currency)}
                            </span>
                            <StatusBadge status={tr.Status} />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <SheetFooter>
              <Button
                asChild
                variant="outline"
                className="flex-1"
                onClick={() => onOpenChange(false)}
              >
                <Link href={`/ledger?account=${account.ID}`}>
                  <BookOpenText className="h-4 w-4" />
                  View Ledger
                </Link>
              </Button>
              <Button
                asChild
                className="flex-1"
                onClick={() => onOpenChange(false)}
              >
                <Link href={`/transfers?from=${account.ID}`}>
                  Send Funds
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
