"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useProfile } from "@/hooks/use-auth";
import { BrandMark } from "@/components/shared/brand-mark";

export default function HomePage() {
  const router = useRouter();
  const { data: user, isLoading } = useProfile();

  useEffect(() => {
    if (!isLoading) {
      router.replace(user ? "/dashboard" : "/login");
    }
  }, [isLoading, user, router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6">
      <div className="flex flex-col items-center gap-3.5">
        <BrandMark className="h-10 w-10" />
        <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
      </div>
    </div>
  );
}
