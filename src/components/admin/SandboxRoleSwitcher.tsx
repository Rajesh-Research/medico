"use client";

import * as React from "react";
import { Shield } from "lucide-react";
import type { RoleSlug } from "@/lib/supabase/database.types";
import { Label } from "@/components/ui/label";

const ROLE_OPTIONS: Array<{ slug: RoleSlug; label: string }> = [
  { slug: "super_admin", label: "Super Admin" },
  { slug: "content_admin", label: "Content Admin" },
  { slug: "medical_reviewer", label: "Medical Reviewer" },
  { slug: "finance_admin", label: "Finance Admin" },
  { slug: "support_admin", label: "Support Admin" },
  { slug: "student", label: "Student (403 Test)" },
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
    <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50/85 px-3 py-1.5 text-xs">
      <Shield className="h-3.5 w-3.5 shrink-0 text-amber-800" />
      <Label
        htmlFor="sandbox-role-select"
        className="whitespace-nowrap text-[11px] font-bold text-amber-950"
      >
        Sandbox Role:
      </Label>
      <select
        id="sandbox-role-select"
        aria-label="Sandbox Role Preview"
        value={role}
        disabled={switching}
        onChange={(e) => handleChange(e.target.value as RoleSlug)}
        className="rounded-md border border-amber-300 bg-white px-2 py-1 text-xs font-bold text-[var(--brand-slate)] focus:border-[var(--brand-maroon)] focus:outline-none"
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
