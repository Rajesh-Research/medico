import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-[#86C232]/50 bg-[#61892F] text-[#FFFFFF]",
        maroonSoft:
          "border-[#61892F]/80 bg-[#26321D] text-[#86C232]",
        secondary:
          "border-[#474B4F] bg-[#31363B] text-[#E6E9EB]",
        outline:
          "border-[#5A6066] bg-[#222629]/85 text-[#E6E9EB]",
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
