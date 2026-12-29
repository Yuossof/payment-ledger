import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[13px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98] cursor-pointer select-none",
  {
    variants: {
      variant: {
        default:
          "bg-zinc-950 text-white shadow-[0_1px_2px_0_rgb(0_0_0/0.12),inset_0_1px_0_0_rgb(255_255_255/0.12)] hover:bg-zinc-800 active:bg-black",
        emerald:
          "bg-emerald-600 text-white shadow-[0_1px_2px_0_rgb(5_150_105/0.2)] hover:bg-emerald-700 active:bg-emerald-800",
        destructive:
          "bg-red-600 text-white shadow-[0_1px_2px_0_rgb(220_38_38/0.2)] hover:bg-red-700 active:bg-red-800",
        "destructive-outline":
          "border border-red-200 bg-white text-red-700 hover:bg-red-50 hover:border-red-300",
        outline:
          "border border-border bg-white text-zinc-900 shadow-[0_1px_2px_0_rgb(0_0_0/0.03)] hover:bg-zinc-50 hover:border-zinc-300",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-zinc-200/80",
        ghost:
          "text-zinc-500 hover:bg-zinc-100/80 hover:text-zinc-950",
        link: "text-zinc-950 underline-offset-4 hover:underline px-0 h-auto active:scale-100",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        xs: "h-7 rounded-md px-2.5 text-xs",
        lg: "h-10 rounded-lg px-5 text-sm",
        icon: "h-9 w-9",
        "icon-sm": "h-8 w-8 rounded-md",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
