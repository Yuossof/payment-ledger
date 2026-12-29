import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
  inverted?: boolean;
}

/** Crisp geometric ledger mark with an emerald live-settlement dot */
export function BrandMark({ className, inverted = false }: BrandMarkProps) {
  return (
    <div
      className={cn(
        "relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border shadow-[0_1px_2px_0_rgb(0_0_0/0.12)]",
        inverted
          ? "border-white/15 bg-white text-zinc-950"
          : "border-zinc-900 bg-zinc-950 text-white",
        className
      )}
    >
      <svg
        viewBox="0 0 20 20"
        fill="none"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="14" height="2.2" rx="1.1" fill="currentColor" />
        <rect
          x="3"
          y="8.9"
          width="9.5"
          height="2.2"
          rx="1.1"
          fill="currentColor"
          opacity="0.72"
        />
        <rect
          x="3"
          y="13.8"
          width="14"
          height="2.2"
          rx="1.1"
          fill="currentColor"
        />
        <circle cx="15.7" cy="10" r="1.6" fill="#10B981" />
      </svg>
    </div>
  );
}
