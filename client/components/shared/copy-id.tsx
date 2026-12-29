"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { cn, truncateId } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface CopyIdProps {
  value: string;
  truncate?: boolean;
  className?: string;
  label?: string;
}

export function CopyId({
  value,
  truncate = true,
  className,
  label = "Copy full ID",
}: CopyIdProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success("ID copied to clipboard");
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error("Failed to copy ID");
    }
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={label}
          className={cn(
            "group inline-flex items-center gap-1.5 rounded-md border border-zinc-200/80 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] text-zinc-600 transition-all duration-150 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950 active:scale-[0.97] cursor-pointer",
            className
          )}
        >
          <span className="truncate">{truncate ? truncateId(value) : value}</span>
          <span className="relative flex h-3 w-3 items-center justify-center shrink-0">
            <AnimatePresence mode="wait" initial={false}>
              {copied ? (
                <motion.span
                  key="check"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.14 }}
                >
                  <Check className="h-3 w-3 text-emerald-700" />
                </motion.span>
              ) : (
                <motion.span
                  key="copy"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.14 }}
                >
                  <Copy className="h-3 w-3 text-zinc-400 transition-colors group-hover:text-zinc-700" />
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        </button>
      </TooltipTrigger>
      <TooltipContent className="font-mono">
        {copied ? "Copied!" : value}
      </TooltipContent>
    </Tooltip>
  );
}
