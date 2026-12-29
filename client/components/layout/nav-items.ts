import {
  ArrowLeftRight,
  BookOpenText,
  LayoutGrid,
  Settings2,
  Wallet,
} from "lucide-react";

export const NAV_ITEMS = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutGrid,
    group: "main",
  },
  {
    label: "Accounts",
    href: "/accounts",
    icon: Wallet,
    group: "main",
  },
  {
    label: "Transfers",
    href: "/transfers",
    icon: ArrowLeftRight,
    group: "main",
  },
  {
    label: "Ledger",
    href: "/ledger",
    icon: BookOpenText,
    group: "main",
  },
  {
    label: "Settings",
    href: "/profile",
    icon: Settings2,
    group: "account",
  },
] as const;
