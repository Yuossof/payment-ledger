"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { useProfile } from "@/hooks/use-auth";
import { FadeIn } from "@/components/motion/primitives";
import { BrandMark } from "@/components/shared/brand-mark";

const PLATFORM_PILLARS = [
  {
    icon: ArrowLeftRight,
    accent: "text-emerald-400 border-emerald-500/20 bg-emerald-500/10",
    title: "Double-entry precision",
    description:
      "Every movement posts balanced debit and credit entries across accounts.",
  },
  {
    icon: KeyRound,
    accent: "text-amber-400 border-amber-500/20 bg-amber-500/10",
    title: "Idempotent transfers",
    description:
      "Every request carries a unique key to guard against duplicate execution.",
  },
  {
    icon: Lock,
    accent: "text-rose-400 border-rose-500/20 bg-rose-500/10",
    title: "HttpOnly session security",
    description:
      "Credentials stay protected inside SameSite=Strict cookies with token refresh.",
  },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: user, isLoading } = useProfile();

  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/dashboard");
    }
  }, [isLoading, user, router]);

  return (
    <div className="grid min-h-screen lg:grid-cols-12 bg-background">
      {/* Left Architectural Brand Panel (Desktop) */}
      <div className="relative hidden lg:flex lg:col-span-5 flex-col justify-between overflow-hidden bg-zinc-950 p-10 text-white bg-ledger-grid border-r border-zinc-900">
        {/* Refined Emerald + Amber ambient glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-emerald-500/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl"
        />

        <div className="relative z-10 flex items-center gap-2.5">
          <BrandMark inverted className="h-8 w-8" />
          <div className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold tracking-[-0.025em] text-white">
              LedgerCore
            </span>
            <span className="mt-0.5 font-mono text-[10px] tracking-[0.06em] text-zinc-400">
              PAYMENT ENGINE
            </span>
          </div>
        </div>

        <FadeIn className="relative z-10 space-y-8 my-auto py-12">
          <div className="space-y-4">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Financial Ledger Infrastructure
            </p>
            <h1 className="text-3xl font-semibold leading-[1.15] tracking-[-0.035em] text-white xl:text-[36px]">
              Clarity for every movement in your ledger.
            </h1>
            <p className="max-w-sm text-[14px] leading-relaxed text-zinc-400">
              Manage multi-currency accounts, execute idempotent transfers, and
              audit double-entry postings in one refined workspace.
            </p>
          </div>

          <div className="space-y-4 border-t border-white/10 pt-8">
            {PLATFORM_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="flex items-start gap-3.5">
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${pillar.accent}`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[13px] font-medium text-white">
                      {pillar.title}
                    </p>
                    <p className="text-[12px] leading-relaxed text-zinc-400">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </FadeIn>

        <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-zinc-500">
          <span>LEDGERCORE · CORE API v1</span>
          <span className="text-emerald-400/80">DOUBLE-ENTRY</span>
        </div>
      </div>

      {/* Right Auth Form Column */}
      <div className="flex flex-col justify-center px-4 py-12 sm:px-8 lg:col-span-7 bg-background bg-ledger-grid-light">
        <div className="mx-auto w-full max-w-[420px]">
          <div className="mb-8 flex flex-col items-center text-center lg:hidden">
            <BrandMark className="mb-3 h-10 w-10" />
            <span className="text-lg font-semibold tracking-[-0.025em] text-zinc-950">
              LedgerCore
            </span>
            <span className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              Double-entry Payment Ledger Engine
            </span>
          </div>

          <FadeIn>{children}</FadeIn>
        </div>
      </div>
    </div>
  );
}
