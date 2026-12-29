"use client";

import { useState, type ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ApiError } from "@/lib/api/errors";

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: true,
            retry: (failureCount, error) => {
              if (error instanceof ApiError && error.status < 500) {
                return false;
              }
              return failureCount < 1;
            },
          },
          mutations: {
            retry: false,
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <MotionConfig reducedMotion="user">
        <TooltipProvider delayDuration={200}>
          {children}
          <Toaster
            position="bottom-right"
            closeButton
            toastOptions={{
              classNames: {
                toast:
                  "font-sans rounded-xl border border-zinc-200 bg-white text-zinc-950 shadow-[0_12px_32px_-8px_rgb(0_0_0/0.12)]",
                title: "text-[13px] font-medium text-zinc-950",
                description: "text-xs text-zinc-500",
                closeButton:
                  "border-zinc-200 bg-white text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950",
                success: "border-emerald-200/80 [&_[data-icon]]:text-emerald-700",
                error: "border-red-200/80 [&_[data-icon]]:text-red-700",
                warning: "border-amber-200/80 [&_[data-icon]]:text-amber-700",
              },
            }}
          />
        </TooltipProvider>
      </MotionConfig>
    </QueryClientProvider>
  );
}
