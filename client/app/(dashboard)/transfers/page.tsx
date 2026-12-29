"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeftRight,
  ArrowRight,
  ChevronRight,
  RefreshCw,
  Wallet,
} from "lucide-react";
import { useAccounts } from "@/hooks/use-accounts";
import { useAllAccountsActivity } from "@/hooks/use-transfers";
import { ApiError } from "@/lib/api/errors";
import { formatAmount, formatDateTime } from "@/lib/utils";
import type { AccountTransfer } from "@/types/api";
import { CreateAccountDialog } from "@/components/accounts/create-account-dialog";
import { CopyId } from "@/components/shared/copy-id";
import { CurrencyBadge } from "@/components/shared/currency-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { CreateTransferForm } from "@/components/transfers/create-transfer-form";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type StatusTab = "all" | "completed" | "pending" | "other";

function TransfersContent() {
  const searchParams = useSearchParams();
  const defaultFrom = searchParams.get("from") ?? undefined;
  const [accountFilter, setAccountFilter] = useState<string>("all");
  const [statusTab, setStatusTab] = useState<StatusTab>("all");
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
    isLoading: transfersLoading,
    isFetching,
    isError: transfersError,
    error: transfersErrObj,
    refetchAll,
  } = useAllAccountsActivity(accounts);

  const filteredTransfers = useMemo(() => {
    return transfers.filter((t) => {
      if (
        accountFilter !== "all" &&
        t.FromAccountID !== accountFilter &&
        t.ToAccountID !== accountFilter
      ) {
        return false;
      }
      if (statusTab !== "all") {
        const s = t.Status.toLowerCase();
        if (statusTab === "completed" && s !== "completed" && s !== "success") {
          return false;
        }
        if (statusTab === "pending" && s !== "pending" && s !== "processing") {
          return false;
        }
        if (
          statusTab === "other" &&
          (s === "completed" ||
            s === "success" ||
            s === "pending" ||
            s === "processing")
        ) {
          return false;
        }
      }
      return true;
    });
  }, [transfers, accountFilter, statusTab]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Payments"
        title="Transfers"
        description="Execute idempotent transfers between accounts and inspect your full settlement history."
      />

      {accountsError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Unable to load accounts</AlertTitle>
          <AlertDescription>
            {accountsErrObj instanceof ApiError
              ? accountsErrObj.message
              : "Failed to load your accounts."}
          </AlertDescription>
        </Alert>
      )}

      {accountsLoading ? (
        <Skeleton className="h-[360px] w-full rounded-xl" />
      ) : accounts.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Open an account first"
          description="You need at least one ledger account before you can initiate a transfer."
          action={<CreateAccountDialog existingAccounts={accounts} />}
        />
      ) : (
        <CreateTransferForm
          accounts={accounts}
          defaultFromAccountId={defaultFrom}
        />
      )}

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-zinc-100 pb-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1">
              <CardTitle>Transfer History</CardTitle>
              <CardDescription>
                {filteredTransfers.length} transfer
                {filteredTransfers.length === 1 ? "" : "s"} shown · Click any
                row for details
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Tabs
                value={statusTab}
                onValueChange={(v) => setStatusTab(v as StatusTab)}
              >
                <TabsList>
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="completed">Completed</TabsTrigger>
                  <TabsTrigger value="pending">Pending</TabsTrigger>
                  <TabsTrigger value="other">Other</TabsTrigger>
                </TabsList>
              </Tabs>

              {accounts.length > 0 && (
                <Select value={accountFilter} onValueChange={setAccountFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by account" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Accounts</SelectItem>
                    {accounts.map((acc) => (
                      <SelectItem key={acc.ID} value={acc.ID}>
                        #{acc.AccountName} ({acc.Currency})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <Button
                variant="outline"
                size="icon"
                onClick={() => refetchAll()}
                disabled={isFetching}
                title="Refresh transfers"
                aria-label="Refresh transfers"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
                />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {transfersError && (
            <div className="p-5 pb-0">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {transfersErrObj instanceof ApiError
                    ? transfersErrObj.message
                    : "Unable to load transfers."}
                </AlertDescription>
              </Alert>
            </div>
          )}

          {accountsLoading || transfersLoading ? (
            <div className="space-y-2.5 p-5">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : filteredTransfers.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={ArrowLeftRight}
                title="No transfers found"
                description="No transfers match the selected filter yet."
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>No.</TableHead>
                  <TableHead>Transfer ID</TableHead>
                  <TableHead>Route</TableHead>
                  <TableHead>Currency</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="w-8" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransfers.map((tr) => (
                  <TableRow
                    key={tr.ID}
                    onClick={() => setSelectedTransfer(tr)}
                    className="group cursor-pointer"
                  >
                    <TableCell className="font-mono font-medium text-zinc-900">
                      #{tr.TransferNumber}
                    </TableCell>
                    <TableCell>
                      <CopyId value={tr.ID} />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-[13px]">
                        <span className="font-mono font-medium text-zinc-900">
                          #{tr.SenderName}
                        </span>
                        <ArrowRight className="h-3 w-3 text-emerald-600 shrink-0" />
                        <span className="font-mono font-medium text-zinc-900">
                          #{tr.ReceiverName}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <CurrencyBadge currency={tr.Currency} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={tr.Status} />
                    </TableCell>
                    <TableCell className="text-zinc-500 whitespace-nowrap tabular-nums">
                      {formatDateTime(tr.CreatedAt)}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold text-zinc-950 tabular-nums">
                      {formatAmount(tr.Amount, tr.Currency)}
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      <ChevronRight className="inline-block h-3.5 w-3.5 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-600" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <TransferDetailSheet
        transfer={selectedTransfer}
        open={Boolean(selectedTransfer)}
        onOpenChange={(open) => !open && setSelectedTransfer(null)}
      />
    </div>
  );
}

export default function TransfersPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-12 w-56" />
          <Skeleton className="h-[360px] w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <TransfersContent />
    </Suspense>
  );
}
