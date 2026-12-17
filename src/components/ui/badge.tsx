import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase",
  {
    variants: {
      variant: {
        default: "bg-surface-2 text-ink-muted border-line",
        crimson: "bg-crimson-soft text-crimson border-crimson/50",
        amber: "bg-amber-soft text-amber border-amber/50",
        steel: "bg-steel-soft text-steel border-steel/50",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
