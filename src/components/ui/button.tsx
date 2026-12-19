import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-bold transition-[color,background-color,border-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86C232] focus-visible:ring-offset-2 focus-visible:ring-offset-[#222629] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#86C232] text-[#181B1E] hover:bg-[#96D142] active:scale-[0.99]",
        secondary:
          "border border-[#474B4F] bg-[#31363B] text-[#FFFFFF] hover:border-[#6B6E70] hover:bg-[#3A4046]",
        outline:
          "border border-[#474B4F] bg-[#2A2E32] text-[#FFFFFF] hover:border-[#86C232] hover:text-[#86C232]",
        ghost:
          "text-[#D4D7D9] hover:bg-[#31363B] hover:text-[#FFFFFF]",
        link: "text-[#86C232] underline-offset-4 hover:text-[#A3DA54] hover:underline",
        destructive:
          "bg-[#BE123C] text-[#FFFFFF] hover:bg-[#E11D48]",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-9 rounded-md px-3.5 text-xs",
        lg: "h-12 rounded-xl px-7 text-base",
        icon: "h-10 w-10",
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
