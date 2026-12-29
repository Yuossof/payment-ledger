"use client";

import {
  CheckCircle2,
  Cookie,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { useLogout, useProfile } from "@/hooks/use-auth";
import { CopyId } from "@/components/shared/copy-id";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

const SECURITY_PROPERTIES = [
  {
    icon: Cookie,
    badgeClass: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
    title: "HttpOnly Cookies",
    description:
      "Session tokens are stored exclusively in browser-managed HttpOnly cookies.",
  },
  {
    icon: Lock,
    badgeClass: "border-amber-200/80 bg-amber-50 text-amber-700",
    title: "SameSite=Strict",
    description:
      "Cross-site request protection is enforced on every authenticated session.",
  },
  {
    icon: RefreshCw,
    badgeClass: "border-rose-200/80 bg-rose-50 text-rose-700",
    title: "Automatic Refresh",
    description:
      "Expired access tokens refresh transparently without interrupting active work.",
  },
];

export default function ProfilePage() {
  const { data: user, isLoading } = useProfile();
  const logout = useLogout();

  const initials = user?.Username
    ? user.Username.slice(0, 2).toUpperCase()
    : "LC";

  return (
    <div className="space-y-8 max-w-3xl">
      <PageHeader
        eyebrow="Account"
        title="Profile & Session"
        description="Inspect your authenticated identity and cookie-based session configuration."
      />

      {/* Profile Header Card */}
      <Card className="overflow-hidden">
        <div className="h-1.5 w-full bg-gradient-to-r from-zinc-950 via-emerald-500 to-amber-500" />
        <CardContent className="p-6">
          {isLoading ? (
            <div className="flex items-center gap-4">
              <Skeleton className="h-14 w-14 rounded-full" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-56" />
              </div>
            </div>
          ) : user ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-base font-semibold tracking-tight text-white ring-4 ring-emerald-500/15">
                  {initials}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="truncate text-lg font-semibold tracking-[-0.02em] text-zinc-950">
                      {user.Username}
                    </h3>
                    <Badge variant="success" className="gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
                      Active Session
                    </Badge>
                  </div>
                  <p className="mt-0.5 truncate text-[13px] text-zinc-500">
                    {user.Email}
                  </p>
                </div>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Identity Details */}
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-zinc-100 pb-4">
          <CardTitle>User Identity</CardTitle>
          <CardDescription>
            Retrieved from the Payment Ledger authentication service
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-6">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
          ) : user ? (
            <div className="divide-y divide-zinc-100">
              <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex items-center gap-2.5 text-[13px] text-zinc-500">
                  <UserIcon className="h-4 w-4 text-zinc-400" />
                  Username
                </span>
                <span className="text-[13px] font-medium text-zinc-950">
                  {user.Username}
                </span>
              </div>

              <div className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex items-center gap-2.5 text-[13px] text-zinc-500">
                  <Mail className="h-4 w-4 text-zinc-400" />
                  Email address
                </span>
                <span className="text-[13px] font-medium text-zinc-950">
                  {user.Email}
                </span>
              </div>

              <div className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="flex items-center gap-2.5 text-[13px] text-zinc-500">
                  <KeyRound className="h-4 w-4 text-zinc-400" />
                  User ID
                </span>
                <CopyId
                  value={user.ID}
                  truncate={false}
                  className="max-w-full overflow-hidden"
                />
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Session Security */}
      <Card className="overflow-hidden">
        <CardHeader className="border-b border-zinc-100 pb-4">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <CardTitle>Session Security</CardTitle>
              <CardDescription>
                Tokens are never persisted in browser localStorage
              </CardDescription>
            </div>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            {SECURITY_PROPERTIES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-4 space-y-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-lg border ${item.badgeClass}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="text-[13px] font-medium text-zinc-950">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-zinc-500">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          <Separator />

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5 text-[13px] text-zinc-500">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600 shrink-0" />
              <p>
                Signing out revokes your active session cookies on this device.
              </p>
            </div>
            <Button
              variant="destructive-outline"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              className="shrink-0"
            >
              <LogOut className="h-4 w-4" />
              {logout.isPending ? "Signing out..." : "Sign out"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
