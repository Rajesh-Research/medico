"use client";

import * as React from "react";
import { useActionState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  EyeOff,
  Globe,
  Link2,
  Loader2,
  Lock,
  Save,
} from "lucide-react";
import {
  updatePassportSettingsAction,
  type PassportActionState,
} from "@/lib/actions/passport";
import type { PassportVisibility } from "@/lib/supabase/database.types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL_STATE: PassportActionState = {
  ok: false,
  message: "",
};

const VISIBILITY_OPTIONS: Array<{
  value: PassportVisibility;
  title: string;
  description: string;
}> = [
  {
    value: "private",
    title: "Private (Default — Only You)",
    description:
      "Public /passport/[slug] links block all data and show a strict privacy lock.",
  },
  {
    value: "unlisted",
    title: "Unlisted — Direct Share Link Only",
    description:
      "Only people with your custom Passport URL can view your earned crests.",
  },
  {
    value: "public",
    title: "Public Skills Passport",
    description:
      "Your verified credentials and White Coat are openly viewable at your Passport link.",
  },
];

interface PassportPrivacyControlsProps {
  initialVisibility: PassportVisibility;
  initialSlug: string;
}

export function PassportPrivacyControls({
  initialVisibility,
  initialSlug,
}: PassportPrivacyControlsProps) {
  const [state, formAction, isPending] = useActionState(
    updatePassportSettingsAction,
    INITIAL_STATE
  );
  const [visibility, setVisibility] =
    React.useState<PassportVisibility>(initialVisibility);
  const [slug, setSlug] = React.useState(initialSlug);
  const [copied, setCopied] = React.useState(false);

  const sharePath = `/passport/${slug.trim().toLowerCase() || initialSlug}`;

  const handleCopy = async () => {
    const fullUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${sharePath}`
        : sharePath;
    await navigator.clipboard?.writeText(fullUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.message ? (
        <Alert
          variant={state.ok ? "success" : "destructive"}
          data-testid="passport-save-alert"
        >
          <CheckCircle2 className="h-4 w-4" />
          <AlertTitle>
            {state.ok ? "Passport Visibility Updated" : "Update Failed"}
          </AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label className="text-sm font-bold text-[var(--brand-slate)]">
            Passport Visibility Mode
          </Label>
          <Badge variant="outline" className="gap-1 capitalize">
            {visibility === "private" ? (
              <Lock className="h-3 w-3 text-slate-600" />
            ) : visibility === "unlisted" ? (
              <Link2 className="h-3 w-3 text-amber-700" />
            ) : (
              <Globe className="h-3 w-3 text-emerald-700" />
            )}
            Selected: {visibility}
          </Badge>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {VISIBILITY_OPTIONS.map((opt) => {
            const active = visibility === opt.value;
            return (
              <label
                key={opt.value}
                className={`flex cursor-pointer flex-col gap-1.5 rounded-xl border p-3.5 transition-all ${
                  active
                    ? "border-2 border-[var(--brand-maroon)] bg-[var(--brand-maroon-soft)]/50 shadow-2xs"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="passportVisibility"
                    value={opt.value}
                    checked={active}
                    onChange={() => setVisibility(opt.value)}
                    className="h-4 w-4 accent-[#7A1C24]"
                  />
                  <span className="text-xs font-extrabold text-[var(--brand-slate)]">
                    {opt.title}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600">
                  {opt.description}
                </p>
              </label>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-12 sm:items-end">
        <div className="space-y-1.5 sm:col-span-6">
          <Label htmlFor="passportSlug">Custom Passport URL Slug</Label>
          <Input
            id="passportSlug"
            name="passportSlug"
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase())}
            placeholder="e.g. dwc-aarav-demo"
          />
          {state.fieldErrors?.passportSlug?.[0] ? (
            <p className="text-xs font-medium text-rose-700">
              {state.fieldErrors.passportSlug[0]}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2 sm:col-span-6">
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Passport Privacy
              </>
            )}
          </Button>

          <Button type="button" variant="outline" onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-700" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy Link
              </>
            )}
          </Button>

          <Button type="button" variant="outline" asChild>
            <Link href={sharePath}>
              <ExternalLink className="h-4 w-4" />
              Open Share Link
            </Link>
          </Button>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-xs text-slate-500">
        {visibility === "private" ? (
          <EyeOff className="h-3.5 w-3.5 text-slate-500" />
        ) : (
          <Globe className="h-3.5 w-3.5 text-emerald-700" />
        )}
        Public path: <code className="font-mono">{sharePath}</code>
      </p>
    </form>
  );
}
