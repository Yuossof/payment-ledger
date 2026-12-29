export interface CurrencyAccent {
  dot: string;
  bar: string;
  badge: string;
  ring: string;
}

const CURRENCY_ACCENTS: Record<string, CurrencyAccent> = {
  USD: {
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
    badge: "border-emerald-200/80 bg-emerald-50/90 text-emerald-800",
    ring: "ring-emerald-500/20",
  },
  EUR: {
    dot: "bg-amber-500",
    bar: "bg-amber-500",
    badge: "border-amber-200/80 bg-amber-50/90 text-amber-800",
    ring: "ring-amber-500/20",
  },
  GBP: {
    dot: "bg-rose-500",
    bar: "bg-rose-500",
    badge: "border-rose-200/80 bg-rose-50/90 text-rose-800",
    ring: "ring-rose-500/20",
  },
  CAD: {
    dot: "bg-orange-500",
    bar: "bg-orange-500",
    badge: "border-orange-200/80 bg-orange-50/90 text-orange-800",
    ring: "ring-orange-500/20",
  },
  AUD: {
    dot: "bg-lime-600",
    bar: "bg-lime-600",
    badge: "border-lime-200/80 bg-lime-50/90 text-lime-800",
    ring: "ring-lime-500/20",
  },
  JPY: {
    dot: "bg-red-500",
    bar: "bg-red-500",
    badge: "border-red-200/80 bg-red-50/90 text-red-800",
    ring: "ring-red-500/20",
  },
  CHF: {
    dot: "bg-stone-600",
    bar: "bg-stone-600",
    badge: "border-stone-200/80 bg-stone-100 text-stone-800",
    ring: "ring-stone-500/20",
  },
};

const FALLBACK_ACCENT: CurrencyAccent = {
  dot: "bg-zinc-600",
  bar: "bg-zinc-600",
  badge: "border-zinc-200 bg-zinc-100 text-zinc-800",
  ring: "ring-zinc-500/20",
};

export function getCurrencyAccent(currency: string): CurrencyAccent {
  return CURRENCY_ACCENTS[currency.trim().toUpperCase()] ?? FALLBACK_ACCENT;
}
