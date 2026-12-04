import * as React from "react";
import { cn } from "@/lib/utils";

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 44 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-9 w-9 shrink-0", className)}
      aria-hidden="true"
    >
      {/* Shield Frame in AVEERANEX Maroon */}
      <path
        d="M22 2L40 8.5V22.5C40 34.2 32.1 42.3 22 46C11.9 42.3 4 34.2 4 22.5V8.5L22 2Z"
        fill="#7A1C24"
        stroke="#5E141B"
        strokeWidth="1.5"
      />
      {/* Inner Clinical White Lapel & Coat Collar Geometry */}
      <path
        d="M22 6.5L35.5 11.4V22.2C35.5 31.3 29.5 37.8 22 41C14.5 37.8 8.5 31.3 8.5 22.2V11.4L22 6.5Z"
        fill="#FFFFFF"
      />
      {/* Maroon Collar V-Notch */}
      <path
        d="M15.5 13L22 24.5L28.5 13L25.5 11.8L22 18.2L18.5 11.8L15.5 13Z"
        fill="#7A1C24"
      />
      {/* Central Precision Medical-Tech Cross + Node */}
      <rect x="20.5" y="25.5" width="3" height="10" rx="1.5" fill="#7A1C24" />
      <rect x="17" y="29" width="10" height="3" rx="1.5" fill="#7A1C24" />
      <circle cx="22" cy="12" r="2" fill="#2563EB" />
    </svg>
  );
}
