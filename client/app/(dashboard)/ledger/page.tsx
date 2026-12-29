"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  BookOpenText,
  ChevronRight,
  RefreshCw,
  Search,
} from "lucide-react";
import { useAccounts } from "@/hooks/use-accounts";
import { useAllAccountsActivity } from "@/hooks/use-transfers";
import { ApiError } from "@/lib/api/errors";
import { cn, formatAmount, formatDateTime } from "@/lib/utils";
import type { AccountTransfer } from "@/types/api";
import { CopyId } from "@/components/shared/copy-id";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { TransferDetailSheet } from "@/components/transfers/transfer-detail-sheet";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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

type DirectionFilter = "all" | "credit" | "debit";
type SortOption = "date_desc" | "date_asc" | "amount_desc" | "amount_asc";

function LedgerContent() {
  const searchParams = useSearchParams();
  const initialAccount = searchParams.get("account") ?? "all";

  const [accountFilter, setAccountFilter] = useState<string>(initialAccount);
  const [directionFilter, setDirectionFilter] =
    useState<DirectionFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("date_desc");
  const [searchQuery, setSearchQuery] = useState("");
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
    isFetching,
    isError: activityError,
    error: activityErrObj,
    refetchAll,
  } = useAllAccountsActivity(accounts);

  const filteredEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = ledgerEntries.filter((entry) => {
      if (accountFilter !== "all" && entry.accountId !== accountFilter) {
        return false;
      }
      if (directionFilter !== "all" && entry.direction !== directionFilter) {
        return false;
      }
      if (query) {
        const matchesTransfer = entry.transferId.toLowerCase().includes(query);
        const matchesAccount = entry.accountName.toLowerCase().includes(query);
        const matchesCounterparty =
          entry.counterpartyName.toLowerCase().includes(query) ||
          entry.counterpartyAccountId.toLowerCase().includes(query);
        if (!matchesTransfer && !matchesAccount && !matchesCounterparty) {
          return false;
        }
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "date_asc":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "amount_desc":
          return b.amount - a.amount;
        case "amount_asc":
          return a.amount - b.amount;
        case "date_desc":
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });
  }, [ledgerEntries, accountFilter, directionFilter, searchQuery, sortBy]);

  const counts = useMemo(() => {
    let credits = 0;
    let debits = 0;
    for (const e of filteredEntries) {
      if (e.direction === "credit") credits += 1;
      else debits += 1;
    }
    return { credits, debits };
  }, [filteredEntries]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Audit Trail"
        title="Financial Ledger"
        description="Double-entry debit and credit postings derived from your account transfers."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchAll()}
            disabled={isFetching}
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        }
      />

      {(accountsError || activityError) && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {accountsErrObj instanceof ApiError
              ? accountsErrObj.message
              : activityErrObj instanceof ApiError
              ? activityErrObj.message
              : "Failed to load ledger entries."}
          </AlertDescription>
        </Alert>
      )}

      {/* Summary Strip */}
      {!accountsLoading && !activityLoading && ledgerEntries.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-border bg-white px-5 py-3.5 text-[13px]">
          <div className="flex items-center gap-2">
            <span className="text-zinc-500">Shown</span>
            <span className="font-mono font-semibold text-zinc-950 tabular-nums">
              {filteredEntries.length}
            </span>
          </div>
          <div className="hidden h-4 w-px bg-zinc-200 sm:block" />
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-zinc-500">Credits</span>
            <span className="font-mono font-semibold text-emerald-700 tabular-nums">
              {counts.credits}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span className="text-zinc-500">Debits</span>
            <span className="font-mono font-semibold text-amber-700 tabular-nums">
              {counts.debits}
            </span>
          </div>
        </div>
      )}

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-zinc-100 pb-4">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <CardTitle>Ledger Postings</CardTitle>
                <CardDescription>
                  {filteredEntries.length} posting
                  {filteredEntries.length === 1 ? "" : "s"} · Click any row to
                  inspect transfer details
                </CardDescription>
              </div>

              <Tabs
                value={directionFilter}
                onValueChange={(v) => setDirectionFilter(v as DirectionFilter)}
              >
                <TabsList>
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="credit">Credits (+)</TabsTrigger>
                  <TabsTrigger value="debit">Debits (−)</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1 min-w-0">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <Input
                  placeholder="Search transfer ID or account name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Select value={accountFilter} onValueChange={setAccountFilter}>
                  <SelectTrigger className="w-[175px]">
                    <SelectValue placeholder="All accounts" />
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

                <Select
                  value={sortBy}
                  onValueChange={(v) => setSortBy(v as SortOption)}
                >
                  <SelectTrigger className="w-[155px]">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="date_desc">Newest first</SelectItem>
                    <SelectItem value="date_asc">Oldest first</SelectItem>
                    <SelectItem value="amount_desc">Highest amount</SelectItem>
                    <SelectItem value="amount_asc">Lowest amount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {accountsLoading || activityLoading ? (
            <div className="space-y-2.5 p-5">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="p-5">
              <EmptyState
                icon={BookOpenText}
                title="No ledger entries found"
                description="Adjust your filters or complete a transfer to see debit and credit postings here."
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Direction</TableHead>
                  <TableHead>Account</TableHead>
                  <TableHead>Counterparty</TableHead>
                  <TableHead>Transfer ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Timestamp</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="w-8" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEntries.map((entry) => {
                  const isCredit = entry.direction === "credit";
                  const matchingTransfer =
                    transfers.find((t) => t.ID === entry.transferId) ?? null;
                  return (
                    <TableRow
                      key={entry.entryKey}
                      onClick={() =>
                        matchingTransfer && setSelectedTransfer(matchingTransfer)
                      }
                      className="group cursor-pointer"
                    >
                      <TableCell>
                        <Badge
                          variant={isCredit ? "success" : "warning"}
                          className="gap-1"
                        >
                          {isCredit ? (
                            <ArrowDownLeft className="h-3 w-3" />
                          ) : (
                            <ArrowUpRight className="h-3 w-3" />
                          )}
                          {isCredit ? "Credit" : "Debit"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono font-medium text-zinc-950">
                        #{entry.accountName}
                      </TableCell>
                      <TableCell className="font-mono text-zinc-500">
                        #{entry.counterpartyName}
                      </TableCell>
                      <TableCell>
                        <CopyId value={entry.transferId} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={entry.status} />
                      </TableCell>
                      <TableCell className="text-zinc-500 whitespace-nowrap tabular-nums">
                        {formatDateTime(entry.createdAt)}
                      </TableCell>
                      <TableCell
                        className={cn(
                          "text-right font-mono font-semibold tabular-nums",
                          isCredit ? "text-emerald-700" : "text-zinc-950"
                        )}
                      >
                        {isCredit ? "+" : "−"}
                        {formatAmount(entry.amount, entry.currency)}
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <ChevronRight className="inline-block h-3.5 w-3.5 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:text-zinc-600" />
                      </TableCell>
                    </TableRow>
                  );
                })}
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

export default function LedgerPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-12 w-56" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      }
    >
      <LedgerContent />
    </Suspense>
  );
}
