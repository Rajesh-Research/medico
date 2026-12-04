import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--brand-maroon)] text-white",
        secondary:
          "border-slate-200 bg-[var(--brand-grey)] text-[var(--brand-slate)]",
        outline:
          "border-slate-300 bg-white text-[var(--brand-slate)]",
        maroonSoft:
          "border-[var(--brand-maroon)]/20 bg-[var(--brand-maroon-soft)] text-[var(--brand-maroon)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
