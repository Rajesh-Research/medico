"use client";

import * as React from "react";
import { Shield } from "lucide-react";
import type { RoleSlug } from "@/lib/supabase/database.types";
import { Label } from "@/components/ui/label";

const ROLE_OPTIONS: Array<{ slug: RoleSlug; label: string }> = [
  { slug: "super_admin", label: "Super Admin" },
  { slug: "content_admin", label: "Admin (No Separate Features — 403 Test)" },
  { slug: "student", label: "User (403 Test)" },
];

export function SandboxRoleSwitcher({
  currentRole,
}: {
  currentRole: RoleSlug;
}) {
  const [role, setRole] = React.useState<RoleSlug>(currentRole);
  const [switching, setSwitching] = React.useState(false);

  const handleChange = async (nextRole: RoleSlug) => {
    setRole(nextRole);
    setSwitching(true);
    try {
      const res = await fetch("/api/admin/sandbox-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      if (res.ok && typeof window !== "undefined") {
        window.location.reload();
      }
    } finally {
      setSwitching(false);
    }
  };

  return (
    <div className="flex items-center gap-2 rounded-xl border border-amber-400/50 bg-[#2B2418] px-3 py-1.5 text-xs">
      <Shield className="h-3.5 w-3.5 shrink-0 text-amber-300" />
      <Label
        htmlFor="sandbox-role-select"
        className="whitespace-nowrap text-[11px] font-bold text-amber-100"
      >
        Sandbox Role:
      </Label>
      <select
        id="sandbox-role-select"
        aria-label="Sandbox Role Preview"
        value={role}
        disabled={switching}
        onChange={(e) => handleChange(e.target.value as RoleSlug)}
        className="rounded-md border border-amber-400/40 bg-[#1B1E21] px-2 py-1 text-xs font-bold text-[#FFFFFF] focus:border-[#86C232] focus:outline-none"
      >
        {ROLE_OPTIONS.map((opt) => (
          <option key={opt.slug} value={opt.slug}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
