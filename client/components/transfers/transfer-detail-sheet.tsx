"use client";

import Link from "next/link";
import {
  ArrowDown,
  ArrowLeftRight,
  BookOpenText,
  Calendar,
  Hash,
} from "lucide-react";
import type { AccountTransfer } from "@/types/api";
import { formatAmount, formatDateTime } from "@/lib/utils";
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

interface TransferDetailSheetProps {
  transfer: AccountTransfer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TransferDetailSheet({
  transfer,
  open,
  onOpenChange,
}: TransferDetailSheetProps) {
  return (
    <Sheet open={open && Boolean(transfer)} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="p-0">
        {transfer && (
          <>
            <SheetHeader>
              <div className="flex items-center gap-2 mb-1">
                <div className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-700">
                  <ArrowLeftRight className="h-3.5 w-3.5" />
                </div>
                <StatusBadge status={transfer.Status} />
              </div>
              <SheetTitle className="font-mono">
                Transfer #{transfer.TransferNumber}
              </SheetTitle>
              <SheetDescription>
                Immutable double-entry transfer record
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Hero Amount */}
              <div className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 p-5 text-center text-white bg-ledger-grid">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/15 blur-2xl"
                />
                <div className="relative z-10">
                  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                    Transfer Amount
                  </p>
                  <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] tabular-nums">
                    {formatAmount(transfer.Amount, transfer.Currency)}
                  </p>
                  <div className="mt-3 flex justify-center">
                    <CurrencyBadge currency={transfer.Currency} />
                  </div>
                </div>
              </div>

              {/* Visual Route */}
              <div className="space-y-3">
                <h4 className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                  Settlement Route
                </h4>
                <div className="rounded-xl border border-border bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                        Source Account
                      </p>
                      <p className="mt-0.5 truncate font-mono text-sm font-semibold text-zinc-950">
                        #{transfer.SenderName}
                      </p>
                    </div>
                    <CopyId value={transfer.FromAccountID} />
                  </div>

                  <div className="flex items-center gap-2 py-0.5">
                    <Separator className="flex-1" />
                    <div className="flex h-6 w-6 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700">
                      <ArrowDown className="h-3 w-3" />
                    </div>
                    <Separator className="flex-1" />
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-wider text-zinc-400">
                        Destination Account
                      </p>
                      <p className="mt-0.5 truncate font-mono text-sm font-semibold text-zinc-950">
                        #{transfer.ReceiverName}
                      </p>
                    </div>
                    <CopyId value={transfer.ToAccountID} />
                  </div>
                </div>
              </div>

              {/* Audit Details */}
              <div className="space-y-3">
                <h4 className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                  Record Details
                </h4>
                <div className="divide-y divide-zinc-100 rounded-xl border border-border bg-white">
                  <div className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]">
                    <span className="flex items-center gap-2 text-zinc-500">
                      <Hash className="h-3.5 w-3.5" />
                      Transfer Number
                    </span>
                    <span className="font-mono font-medium text-zinc-950">
                      #{transfer.TransferNumber}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]">
                    <span className="text-zinc-500 shrink-0">Transfer ID</span>
                    <CopyId value={transfer.ID} />
                  </div>
                  <div className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]">
                    <span className="flex items-center gap-2 text-zinc-500">
                      <Calendar className="h-3.5 w-3.5" />
                      Created
                    </span>
                    <span className="font-medium text-zinc-950 tabular-nums">
                      {formatDateTime(transfer.CreatedAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]">
                    <span className="text-zinc-500">Status</span>
                    <StatusBadge status={transfer.Status} />
                  </div>
                </div>
              </div>
            </div>

            <SheetFooter>
              <Button
                asChild
                variant="outline"
                className="w-full"
                onClick={() => onOpenChange(false)}
              >
                <Link href="/ledger">
                  <BookOpenText className="h-4 w-4" />
                  Inspect in Ledger
                </Link>
              </Button>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
