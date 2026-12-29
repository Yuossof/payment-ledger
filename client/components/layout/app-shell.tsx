"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGroup, motion } from "motion/react";
import {
  ArrowUpRight,
  ChevronDown,
  LogOut,
  Menu,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLogout, useProfile } from "@/hooks/use-auth";
import { MOTION_SPRING, PageTransition } from "@/components/motion/primitives";
import { BrandMark } from "@/components/shared/brand-mark";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { NAV_ITEMS } from "./nav-items";

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { data: user } = useProfile();
  const logout = useLogout();

  const currentItem =
    NAV_ITEMS.find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    ) ?? NAV_ITEMS[0];

  const mainNav = NAV_ITEMS.filter((i) => i.group === "main");
  const accountNav = NAV_ITEMS.filter((i) => i.group === "account");

  const initials = user?.Username
    ? user.Username.slice(0, 2).toUpperCase()
    : "LC";

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[248px] lg:flex-col lg:fixed lg:inset-y-0 border-r border-border bg-white z-30">
        {/* Brand */}
        <div className="flex h-14 items-center justify-between border-b border-border px-5">
          <Link
            href="/dashboard"
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <BrandMark className="h-7 w-7 transition-transform duration-150 group-hover:scale-[1.03]" />
            <div className="flex flex-col leading-none">
              <span className="text-[14px] font-semibold tracking-[-0.025em] text-zinc-950">
                LedgerCore
              </span>
              <span className="mt-0.5 font-mono text-[10px] tracking-[0.04em] text-zinc-400">
                PAYMENT ENGINE
              </span>
            </div>
          </Link>
          <span
            title="Live ledger connected"
            className="inline-flex items-center gap-1 rounded-full border border-emerald-200/80 bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            LIVE
          </span>
        </div>

        {/* Nav */}
        <div className="flex flex-1 flex-col justify-between overflow-y-auto px-3 py-4">
          <LayoutGroup id="sidebar-nav">
            <div className="space-y-6">
              <nav className="space-y-0.5" aria-label="Main">
                <p className="px-2.5 pb-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                  Workspace
                </p>
                {mainNav.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-150",
                        isActive
                          ? "text-white"
                          : "text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-950"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="sidebar-active-pill"
                          transition={MOTION_SPRING}
                          className="absolute inset-0 rounded-lg bg-zinc-950 shadow-[0_1px_3px_0_rgb(0_0_0/0.14)]"
                        />
                      )}
                      <Icon
                        className={cn(
                          "relative z-10 h-4 w-4 shrink-0 transition-colors duration-150",
                          isActive ? "text-emerald-400" : "text-zinc-400"
                        )}
                        strokeWidth={isActive ? 2 : 1.75}
                      />
                      <span className="relative z-10">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <nav className="space-y-0.5" aria-label="Account">
                <p className="px-2.5 pb-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-zinc-400">
                  Account
                </p>
                {accountNav.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors duration-150",
                        isActive
                          ? "text-white"
                          : "text-zinc-600 hover:bg-zinc-100/80 hover:text-zinc-950"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="sidebar-active-pill"
                          transition={MOTION_SPRING}
                          className="absolute inset-0 rounded-lg bg-zinc-950 shadow-[0_1px_3px_0_rgb(0_0_0/0.14)]"
                        />
                      )}
                      <Icon
                        className={cn(
                          "relative z-10 h-4 w-4 shrink-0 transition-colors duration-150",
                          isActive ? "text-emerald-400" : "text-zinc-400"
                        )}
                        strokeWidth={isActive ? 2 : 1.75}
                      />
                      <span className="relative z-10">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </LayoutGroup>

          <div className="space-y-3 pt-4">
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200/70 bg-emerald-50/60 px-3 py-2 text-[11px] text-emerald-900">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span className="truncate font-medium">
                Idempotent &amp; Cookie-Secured
              </span>
            </div>

            {user && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-zinc-50/60 p-2.5">
                <Link
                  href="/profile"
                  className="flex items-center gap-2.5 min-w-0 flex-1 group"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-[11px] font-semibold text-white ring-2 ring-emerald-500/20">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-zinc-950 group-hover:underline underline-offset-2">
                      {user.Username}
                    </p>
                    <p className="truncate text-[11px] text-zinc-500">
                      {user.Email}
                    </p>
                  </div>
                </Link>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => logout.mutate()}
                      disabled={logout.isPending}
                      aria-label="Sign out"
                      className="text-zinc-400 hover:text-zinc-950 shrink-0"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Sign out</TooltipContent>
                </Tooltip>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Navigation Sheet */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="p-0" hideCloseButton={false}>
          <SheetTitle className="sr-only">Navigation menu</SheetTitle>
          <SheetDescription className="sr-only">
            Primary workspace navigation for LedgerCore
          </SheetDescription>
          <div className="flex h-14 items-center gap-2.5 border-b border-border px-5">
            <BrandMark className="h-7 w-7" />
            <div className="flex flex-col leading-none">
              <span className="text-[14px] font-semibold tracking-[-0.025em] text-zinc-950">
                LedgerCore
              </span>
              <span className="mt-0.5 font-mono text-[10px] tracking-[0.04em] text-zinc-400">
                PAYMENT ENGINE
              </span>
            </div>
          </div>

          <div className="flex flex-1 flex-col justify-between px-3 py-4 overflow-y-auto">
            <nav className="space-y-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-zinc-950 text-white"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        isActive ? "text-emerald-400" : "text-zinc-400"
                      )}
                    />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="space-y-3 border-t border-border pt-4">
              {user && (
                <div className="flex items-center gap-2.5 px-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-[11px] font-semibold text-white">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-zinc-950">
                      {user.Username}
                    </p>
                    <p className="truncate text-[11px] text-zinc-500">
                      {user.Email}
                    </p>
                  </div>
                </div>
              )}
              <Button
                variant="destructive-outline"
                className="w-full justify-start"
                onClick={() => logout.mutate()}
                disabled={logout.isPending}
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col lg:pl-[248px] min-w-0">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon-sm"
              className="lg:hidden -ml-1"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-4.5 w-4.5" />
            </Button>
            <div className="flex items-center gap-2 text-[13px] min-w-0">
              <span className="hidden sm:inline text-zinc-400">LedgerCore</span>
              <span className="hidden sm:inline text-zinc-300">/</span>
              <h1 className="truncate font-semibold tracking-[-0.015em] text-zinc-950">
                {currentItem.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href="/transfers">
                New Transfer
                <ArrowUpRight className="h-3.5 w-3.5 text-emerald-400" />
              </Link>
            </Button>

            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 pl-1.5 pr-2.5 rounded-full"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-950 text-[10px] font-semibold text-white">
                      {initials}
                    </span>
                    <span className="hidden sm:inline max-w-[120px] truncate text-[13px] font-medium text-zinc-900">
                      {user.Username}
                    </span>
                    <ChevronDown className="h-3 w-3 text-zinc-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <div className="flex flex-col space-y-0.5">
                      <span className="text-[13px] font-semibold text-zinc-950">
                        {user.Username}
                      </span>
                      <span className="text-[11px] font-normal text-zinc-500 truncate">
                        {user.Email}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/profile">
                      <Settings2 className="h-4 w-4 text-zinc-500" />
                      Profile &amp; Session
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => logout.mutate()}
                    disabled={logout.isPending}
                    className="text-red-700 focus:bg-red-50 focus:text-red-800"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <PageTransition key={pathname}>{children}</PageTransition>
          </div>
        </main>
      </div>
    </div>
  );
}
