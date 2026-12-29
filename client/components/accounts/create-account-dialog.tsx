"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";
import { useCreateAccount } from "@/hooks/use-accounts";
import { ApiError } from "@/lib/api/errors";
import { getCurrencyAccent } from "@/lib/currency-theme";
import { cn } from "@/lib/utils";
import {
  createAccountSchema,
  SUPPORTED_CURRENCIES,
  type CreateAccountFormValues,
} from "@/lib/validations/account";
import type { Account } from "@/types/api";
import { FadeIn } from "@/components/motion/primitives";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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

interface CreateAccountDialogProps {
  existingAccounts: Account[];
  triggerLabel?: string;
}

export function CreateAccountDialog({
  existingAccounts,
  triggerLabel = "Create Account",
}: CreateAccountDialogProps) {
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const createAccount = useCreateAccount();

  const existingCurrencies = new Set(
    existingAccounts.map((a) => a.Currency.toUpperCase())
  );

  const defaultCurrency =
    SUPPORTED_CURRENCIES.find((c) => !existingCurrencies.has(c.code))?.code ??
    "USD";

  const {
    control,
    register,
    setValue,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateAccountFormValues>({
    resolver: zodResolver(createAccountSchema),
    defaultValues: {
      accountName: "",
      currency: defaultCurrency,
    },
  });

  const selectedCurrency = useWatch({ control, name: "currency" });

  const onSubmit = async (values: CreateAccountFormValues) => {
    setServerError(null);
    try {
      const account = await createAccount.mutateAsync({
        account_name: values.accountName,
        currency: values.currency,
      });
      toast.success(
        `${account.Currency} account created (${account.AccountName})`
      );
      reset({ accountName: "", currency: defaultCurrency });
      setOpen(false);
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError("Failed to create account. Please try again.");
      }
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) {
          setServerError(null);
          setValue("accountName", "");
          setValue("currency", defaultCurrency);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 text-emerald-400" />
          {triggerLabel}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Open a currency account</DialogTitle>
          <DialogDescription>
            Each user can hold one ledger account per currency. Choose a unique
            name for your account.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && (
            <FadeIn>
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            </FadeIn>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="accountName">Account name</Label>
            <Input
              id="accountName"
              type="text"
              maxLength={50}
              placeholder="e.g. Everyday spending"
              className="h-10"
              aria-invalid={Boolean(errors.accountName)}
              {...register("accountName")}
            />
            {errors.accountName && (
              <p className="text-xs text-red-700">
                {errors.accountName.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="currency">Currency</Label>
            <Select
              value={selectedCurrency}
              onValueChange={(val) =>
                setValue("currency", val, { shouldValidate: true })
              }
            >
              <SelectTrigger id="currency" className="h-10">
                <SelectValue placeholder="Select currency" />
              </SelectTrigger>
              <SelectContent>
                {SUPPORTED_CURRENCIES.map((c) => {
                  const alreadyExists = existingCurrencies.has(c.code);
                  const accent = getCurrencyAccent(c.code);
                  return (
                    <SelectItem
                      key={c.code}
                      value={c.code}
                      disabled={alreadyExists}
                    >
                      <span className="inline-flex items-center gap-2">
                        <span
                          className={cn("h-2 w-2 rounded-full", accent.dot)}
                        />
                        <span className="font-mono font-medium">{c.code}</span>
                        <span className="text-zinc-500">— {c.name}</span>
                        {alreadyExists ? (
                          <span className="text-zinc-400">(Active)</span>
                        ) : null}
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            {errors.currency && (
              <p className="text-xs text-red-700">{errors.currency.message}</p>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={createAccount.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createAccount.isPending}>
              {createAccount.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
