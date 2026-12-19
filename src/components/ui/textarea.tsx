import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[110px] w-full rounded-lg border border-[#474B4F] bg-[#1B1E21] px-3.5 py-2.5 text-sm text-[#FFFFFF] placeholder:text-[#8A8E91] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86C232]/25 focus-visible:border-[#86C232] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

export { Textarea };
