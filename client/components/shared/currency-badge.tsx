import { cn } from "@/lib/utils";
import { getCurrencyAccent } from "@/lib/currency-theme";

interface CurrencyBadgeProps {
  currency: string;
  className?: string;
}

export function CurrencyBadge({ currency, className }: CurrencyBadgeProps) {
  const code = currency.trim().toUpperCase();
  const accent = getCurrencyAccent(code);

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-tight",
        accent.badge,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", accent.dot)} />
      {code}
    </span>
  );
}
