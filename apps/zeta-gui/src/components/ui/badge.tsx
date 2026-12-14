import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "bg-[var(--surface-active)] text-[var(--foreground)]",
        secondary: "bg-[var(--secondary)] text-[var(--muted-foreground)]",
        outline: "border border-[var(--border)] text-[var(--muted-foreground)]",
        success: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
        warning: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
        destructive: "bg-red-500/12 text-red-500",
        info: "bg-[var(--surface-active)] text-[var(--foreground)]",
        violet: "bg-violet-500/12 text-violet-500",
      },
    },
    defaultVariants: {
      variant: "secondary",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
