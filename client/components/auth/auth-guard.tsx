"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useProfile } from "@/hooks/use-auth";
import { BrandMark } from "@/components/shared/brand-mark";

export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: user, isLoading, isError } = useProfile();

  useEffect(() => {
    if (!isLoading && (isError || !user)) {
      router.replace("/login");
    }
  }, [isLoading, isError, user, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6">
        <div className="flex flex-col items-center gap-3.5">
          <BrandMark className="h-10 w-10" />
          <div className="flex items-center gap-2 font-mono text-xs text-zinc-500">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
            <span>Verifying session</span>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !user) {
    return null;
  }

  return <>{children}</>;
}
