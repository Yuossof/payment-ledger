import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();

  if (normalized === "completed" || normalized === "success") {
    return (
      <Badge variant="success" className="gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
        Completed
      </Badge>
    );
  }
  if (normalized === "pending" || normalized === "processing") {
    return (
      <Badge variant="warning" className="gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-600 animate-pulse" />
        Pending
      </Badge>
    );
  }
  if (normalized === "failed" || normalized === "cancelled") {
    return (
      <Badge variant="destructive" className="gap-1.5 capitalize">
        <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
        {status}
      </Badge>
    );
  }
  if (normalized === "reversed") {
    return (
      <Badge variant="secondary" className="gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-zinc-500" />
        Reversed
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className={cn("gap-1.5 capitalize")}>
      <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
      {status}
    </Badge>
  );
}
