"use client";

import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  KeyRound,
  Loader2,
  RefreshCw,
  Send,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useCreateTransfer } from "@/hooks/use-transfers";
import { ApiError } from "@/lib/api/errors";
import { getCurrencyAccent } from "@/lib/currency-theme";
import { cn, formatAmount, truncateId } from "@/lib/utils";
import {
  createTransferSchema,
  type CreateTransferFormValues,
} from "@/lib/validations/transfer";
import type { Account, CreateTransferPayload, Transfer } from "@/types/api";
import {
  AnimatedCheck,
  FadeIn,
  MOTION_EASE,
} from "@/components/motion/primitives";
import { CopyId } from "@/components/shared/copy-id";
import { CurrencyBadge } from "@/components/shared/currency-badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface CreateTransferFormProps {
  accounts: Account[];
  defaultFromAccountId?: string;
}

type ConfirmDialogState =
  | { step: "review"; values: CreateTransferFormValues }
  | {
      step: "success";
      values: CreateTransferFormValues;
      senderName: string;
      currency: string;
      transfer: Transfer | null;
      usedKey: string;
    };

export function CreateTransferForm({
  accounts,
  defaultFromAccountId,
}: CreateTransferFormProps) {
  const createTransfer = useCreateTransfer();
  const [serverError, setServerError] = useState<string | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() =>
    crypto.randomUUID()
  );
  const [keySpinCount, setKeySpinCount] = useState(0);
  const [dialogState, setDialogState] = useState<ConfirmDialogState | null>(
    null
  );

  const initialFrom =
    defaultFromAccountId &&
    accounts.some((a) => a.ID === defaultFromAccountId)
      ? defaultFromAccountId
      : (accounts[0]?.ID ?? "");

  const {
    control,
    register,
    setValue,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTransferFormValues>({
    resolver: zodResolver(createTransferSchema),
    defaultValues: {
      from_account_id: initialFrom,
      receiver_account_name: "",
      amount: undefined,
    },
  });

  useEffect(() => {
    if (defaultFromAccountId) {
      setValue("from_account_id", defaultFromAccountId);
    }
  }, [defaultFromAccountId, setValue]);

  const fromAccountId = useWatch({ control, name: "from_account_id" });
  const receiverAccountName = useWatch({
    control,
    name: "receiver_account_name",
  });
  const amountValue = useWatch({ control, name: "amount" });

  const fromAccount = accounts.find((a) => a.ID === fromAccountId);
  const otherOwnAccounts = accounts.filter((a) => a.ID !== fromAccountId);

  const regenerateKey = () => {
    setIdempotencyKey(crypto.randomUUID());
    setKeySpinCount((c) => c + 1);
  };

  const handleOpenConfirm = (values: CreateTransferFormValues) => {
    setServerError(null);
    const sender = accounts.find(
      (account) => account.ID === values.from_account_id
    );
    if (!sender) {
      setServerError("Select a valid source account and try again.");
      return;
    }

    if (
      sender.AccountName.toLowerCase() ===
      values.receiver_account_name.toLowerCase()
    ) {
      setServerError("Source and destination accounts must be different.");
      return;
    }

    setDialogState({ step: "review", values });
  };

  const handleConfirmTransfer = async () => {
    if (!dialogState || dialogState.step !== "review") return;
    const confirmPayload = dialogState.values;
    const usedKey = idempotencyKey;
    setServerError(null);

    try {
      const sender = accounts.find(
        (account) => account.ID === confirmPayload.from_account_id
      );
      if (!sender) {
        setDialogState(null);
        setServerError("The source account is no longer available.");
        return;
      }

      const payload: CreateTransferPayload = {
        sender_account_name: sender.AccountName,
        receiver_account_name: confirmPayload.receiver_account_name,
        amount: confirmPayload.amount,
      };
      const result = await createTransfer.mutateAsync({
        payload,
        idempotencyKey: usedKey,
      });

      toast.success(
        `Transfer of ${formatAmount(
          confirmPayload.amount,
          sender.Currency
        )} submitted`
      );

      setDialogState({
        step: "success",
        values: confirmPayload,
        senderName: sender.AccountName,
        currency: sender.Currency,
        transfer: result ?? null,
        usedKey,
      });

      reset({
        from_account_id: confirmPayload.from_account_id,
        receiver_account_name: "",
        amount: undefined,
      });
      regenerateKey();
    } catch (err) {
      setDialogState(null);
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.code === "idempotency_conflict") {
          regenerateKey();
        }
      } else {
        setServerError("Transfer failed. Please verify details and try again.");
      }
    }
  };

  const insufficientBalance =
    fromAccount !== undefined &&
    typeof amountValue === "number" &&
    !Number.isNaN(amountValue) &&
    amountValue > fromAccount.Balance;

  const hasValidPreviewAmount =
    typeof amountValue === "number" &&
    !Number.isNaN(amountValue) &&
    amountValue > 0;

  const projectedRemaining =
    fromAccount && hasValidPreviewAmount
      ? fromAccount.Balance - amountValue
      : null;

  return (
    <>
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Transfer Composer */}
        <Card className="lg:col-span-7 overflow-hidden">
          <CardHeader className="border-b border-zinc-100 pb-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <CardTitle>Send Funds</CardTitle>
                <CardDescription>
                  Execute an atomic, idempotent transfer between ledger accounts
                </CardDescription>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 pl-2.5 pr-1 py-1 font-mono text-[11px] text-zinc-600">
                <KeyRound className="h-3 w-3 text-amber-600 shrink-0" />
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-help">
                      {truncateId(idempotencyKey, 6, 4)}
                    </span>
                  </TooltipTrigger>
                  <TooltipContent className="font-mono">
                    Idempotency-Key: {idempotencyKey}
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={regenerateKey}
                      aria-label="Generate new idempotency key"
                      className="flex h-5 w-5 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 cursor-pointer"
                    >
                      <motion.span
                        key={keySpinCount}
                        initial={{ rotate: keySpinCount > 0 ? -180 : 0 }}
                        animate={{ rotate: 0 }}
                        transition={{ duration: 0.25, ease: MOTION_EASE }}
                        className="flex items-center justify-center"
                      >
                        <RefreshCw className="h-3 w-3" />
                      </motion.span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>Rotate idempotency key</TooltipContent>
                </Tooltip>
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-6">
            <form
              onSubmit={handleSubmit(handleOpenConfirm)}
              className="space-y-5"
              noValidate
            >
              {serverError && (
                <FadeIn>
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{serverError}</AlertDescription>
                  </Alert>
                </FadeIn>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="from_account_id">Source Account</Label>
                  <Select
                    value={fromAccountId}
                    onValueChange={(val) => {
                      setValue("from_account_id", val, { shouldValidate: true });
                      regenerateKey();
                    }}
                  >
                    <SelectTrigger id="from_account_id" className="h-10">
                      <SelectValue placeholder="Select source account" />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.map((acc) => {
                        const accent = getCurrencyAccent(acc.Currency);
                        return (
                          <SelectItem key={acc.ID} value={acc.ID}>
                            <span className="inline-flex items-center gap-2">
                              <span
                                className={cn(
                                  "h-2 w-2 rounded-full shrink-0",
                                  accent.dot
                                )}
                              />
                              <span className="font-mono font-medium">
                                #{acc.AccountName}
                              </span>
                              <span className="text-zinc-400">
                                ({acc.Currency})
                              </span>
                              <span className="text-zinc-500 tabular-nums">
                                — {formatAmount(acc.Balance, acc.Currency)}
                              </span>
                            </span>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                  {fromAccount && (
                    <p className="text-xs text-zinc-500">
                      Available:{" "}
                      <span className="font-mono font-medium text-zinc-900 tabular-nums">
                        {formatAmount(fromAccount.Balance, fromAccount.Currency)}
                      </span>
                    </p>
                  )}
                  {errors.from_account_id && (
                    <p className="text-xs text-red-700">
                      {errors.from_account_id.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="amount">
                    Amount{" "}
                    {fromAccount ? (
                      <span className="font-mono text-xs font-normal text-zinc-500">
                        ({fromAccount.Currency})
                      </span>
                    ) : null}
                  </Label>
                  <div className="relative">
                    <Input
                      id="amount"
                      type="number"
                      min={1}
                      step={1}
                      placeholder="100"
                      className="h-10 pr-14 font-mono tabular-nums text-[15px]"
                      aria-invalid={
                        Boolean(errors.amount) || insufficientBalance
                      }
                      {...register("amount", { valueAsNumber: true })}
                    />
                    {fromAccount && (
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[11px] font-medium text-zinc-400">
                        {fromAccount.Currency}
                      </span>
                    )}
                  </div>
                  {errors.amount && (
                    <p className="text-xs text-red-700">
                      {errors.amount.message}
                    </p>
                  )}
                  {!errors.amount && insufficientBalance && (
                    <p className="flex items-center gap-1.5 text-xs text-amber-700">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      Amount exceeds your current available balance.
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="receiver_account_name">
                  Destination Account Name
                </Label>
                <Input
                  id="receiver_account_name"
                  type="text"
                  maxLength={50}
                  placeholder="Enter recipient account name"
                  className="h-10 font-mono"
                  aria-invalid={Boolean(errors.receiver_account_name)}
                  {...register("receiver_account_name", {
                    onChange: () => regenerateKey(),
                  })}
                />
                {errors.receiver_account_name && (
                  <p className="text-xs text-red-700">
                    {errors.receiver_account_name.message}
                  </p>
                )}

                {otherOwnAccounts.length > 0 && (
                  <div className="pt-1 space-y-2">
                    <p className="text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-400">
                      Quick fill your account
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {otherOwnAccounts.map((acc) => {
                        const accent = getCurrencyAccent(acc.Currency);
                        const selected =
                          (receiverAccountName ?? "").toLocaleLowerCase() ===
                          acc.AccountName.toLocaleLowerCase();
                        return (
                          <button
                            key={acc.ID}
                            type="button"
                            onClick={() => {
                              setValue(
                                "receiver_account_name",
                                acc.AccountName,
                                { shouldValidate: true }
                              );
                              regenerateKey();
                            }}
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all duration-150 cursor-pointer active:scale-[0.97]",
                              selected
                                ? "border-zinc-950 bg-zinc-950 text-white"
                                : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950"
                            )}
                          >
                            <span
                              className={cn(
                                "h-1.5 w-1.5 rounded-full",
                                accent.dot
                              )}
                            />
                            <span className="font-mono">#{acc.AccountName}</span>
                            <span className="font-mono text-[10px] text-zinc-400">
                              {acc.Currency}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-100 pt-5">
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>Protected by idempotency key</span>
                </div>
                <Button
                  type="submit"
                  size="lg"
                  disabled={createTransfer.isPending || accounts.length === 0}
                >
                  <Send className="h-4 w-4 text-emerald-400" />
                  Review Transfer
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Right: Live Settlement Preview Panel */}
        <div className="lg:col-span-5 flex flex-col justify-between overflow-hidden rounded-xl border border-zinc-900 bg-zinc-950 p-6 text-white bg-ledger-grid relative shadow-[0_10px_30px_-12px_rgb(0_0_0/0.35)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-emerald-500/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-amber-500/12 blur-3xl"
          />

          <div className="relative z-10 space-y-5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-zinc-400">
                Settlement Preview
              </span>
              {fromAccount && <CurrencyBadge currency={fromAccount.Currency} />}
            </div>

            <div>
              <p className="text-xs text-zinc-400">Transfer Amount</p>
              <p className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-white tabular-nums">
                {fromAccount && hasValidPreviewAmount
                  ? formatAmount(amountValue, fromAccount.Currency)
                  : fromAccount
                  ? formatAmount(0, fromAccount.Currency)
                  : "—"}
              </p>
            </div>

            {/* Route Card */}
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-zinc-400">From</span>
                <span className="font-mono text-[13px] font-medium text-white truncate">
                  {fromAccount ? `#${fromAccount.AccountName}` : "Select account"}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="h-px flex-1 bg-white/10" />
                <div className="flex h-6 w-6 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/15 text-emerald-400">
                  <ArrowDown className="h-3 w-3" />
                </div>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-zinc-400">To</span>
                <span
                  className={cn(
                    "font-mono text-[13px] font-medium truncate",
                    receiverAccountName?.trim()
                      ? "text-emerald-300"
                      : "text-zinc-500"
                  )}
                >
                  {receiverAccountName?.trim()
                    ? `#${receiverAccountName.trim()}`
                    : "Awaiting recipient"}
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-6 space-y-2 border-t border-white/10 pt-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">Current Balance</span>
              <span className="font-mono text-zinc-200 tabular-nums">
                {fromAccount
                  ? formatAmount(fromAccount.Balance, fromAccount.Currency)
                  : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">Projected Remaining</span>
              <span
                className={cn(
                  "font-mono font-medium tabular-nums",
                  projectedRemaining === null
                    ? "text-zinc-500"
                    : projectedRemaining < 0
                    ? "text-amber-400"
                    : "text-emerald-400"
                )}
              >
                {fromAccount && projectedRemaining !== null
                  ? formatAmount(projectedRemaining, fromAccount.Currency)
                  : "—"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation -> Processing -> Success Receipt Dialog */}
      <Dialog
        open={Boolean(dialogState)}
        onOpenChange={(open) => {
          if (!open && !createTransfer.isPending) {
            setDialogState(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            {dialogState?.step === "review" && (
              <motion.div
                key="review"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.16, ease: MOTION_EASE }}
                className="space-y-5"
              >
                <DialogHeader>
                  <DialogTitle>Confirm transfer</DialogTitle>
                  <DialogDescription>
                    Verify the route and amount before submitting to the ledger.
                  </DialogDescription>
                </DialogHeader>

                <div className="rounded-xl border border-border bg-zinc-50/70 p-4 space-y-4">
                  <div className="text-center py-1">
                    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                      Amount
                    </p>
                    <p className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-zinc-950 tabular-nums">
                      {formatAmount(
                        dialogState.values.amount,
                        fromAccount?.Currency
                      )}
                    </p>
                  </div>

                  <Separator />

                  <div className="space-y-2.5 text-[13px]">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-zinc-500">From</span>
                      <span className="font-mono font-medium text-zinc-950">
                        #{fromAccount?.AccountName ??
                          truncateId(dialogState.values.from_account_id)}{" "}
                        <span className="text-zinc-400">
                          ({fromAccount?.Currency})
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-zinc-500 shrink-0">To</span>
                      <span className="font-mono font-medium text-zinc-950 break-all text-right">
                        #{dialogState.values.receiver_account_name}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-4 text-xs pt-1">
                      <span className="text-zinc-500">Idempotency Key</span>
                      <span className="font-mono text-zinc-500">
                        {truncateId(idempotencyKey)}
                      </span>
                    </div>
                  </div>
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDialogState(null)}
                    disabled={createTransfer.isPending}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={handleConfirmTransfer}
                    disabled={createTransfer.isPending}
                    className="min-w-[144px]"
                  >
                    {createTransfer.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Confirm &amp; Send
                        <ArrowRight className="h-4 w-4 text-emerald-400" />
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </motion.div>
            )}

            {dialogState?.step === "success" && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.2, ease: MOTION_EASE }}
                className="space-y-5"
              >
                <div className="flex flex-col items-center text-center pt-2">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600 ring-4 ring-emerald-500/10">
                    <AnimatedCheck className="h-6 w-6" />
                  </div>
                  <DialogHeader className="items-center text-center pr-0">
                    <DialogTitle className="text-lg">
                      Transfer submitted
                    </DialogTitle>
                    <DialogDescription>
                      Your transfer has been recorded in the payment ledger.
                    </DialogDescription>
                  </DialogHeader>
                </div>

                <div className="rounded-xl border border-border bg-zinc-50/70 p-4 space-y-3 text-[13px]">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500">Amount</span>
                    <span className="font-mono text-base font-semibold text-emerald-700 tabular-nums">
                      {formatAmount(
                        dialogState.values.amount,
                        dialogState.currency
                      )}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-zinc-500">Route</span>
                    <span className="flex items-center gap-1.5 font-mono text-xs font-medium text-zinc-950">
                      #{dialogState.senderName}
                      <ArrowRight className="h-3 w-3 text-emerald-600" />#
                      {dialogState.values.receiver_account_name}
                    </span>
                  </div>
                  {dialogState.transfer?.TransferNumber !== undefined && (
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-zinc-500">Transfer No.</span>
                      <span className="font-mono text-xs font-medium text-zinc-950">
                        #{dialogState.transfer.TransferNumber}
                      </span>
                    </div>
                  )}
                  {dialogState.transfer?.ID && (
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-zinc-500">Transfer ID</span>
                      <CopyId value={dialogState.transfer.ID} />
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-4 text-xs">
                    <span className="text-zinc-500">Idempotency Key</span>
                    <CopyId value={dialogState.usedKey} />
                  </div>
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    className="w-full"
                    onClick={() => setDialogState(null)}
                  >
                    Done
                  </Button>
                </DialogFooter>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </>
  );
}
