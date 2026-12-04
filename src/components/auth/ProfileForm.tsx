"use client";

import * as React from "react";
import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Save } from "lucide-react";
import {
  updateProfileAction,
  type ProfileActionState,
} from "@/lib/actions/auth";
import type {
  GraphicsPreference,
  PassportVisibility,
} from "@/lib/supabase/database.types";
import { STUDY_YEAR_OPTIONS } from "@/lib/validators/auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL_STATE: ProfileActionState = {
  ok: false,
  message: "",
};

interface ProfileFormProps {
  initialProfile: {
    email: string;
    fullName: string;
    institutionName: string;
    studyYear: string;
    city: string;
    state: string;
    graphicsPreference: GraphicsPreference;
    passportVisibility: PassportVisibility;
  };
}

export function ProfileForm({ initialProfile }: ProfileFormProps) {
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {state.message ? (
        <Alert variant={state.ok ? "success" : "destructive"}>
          {state.ok ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertTitle>
            {state.ok ? "Profile Saved" : "Update Failed"}
          </AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="prof-email">Registered Email</Label>
        <Input
          id="prof-email"
          type="email"
          value={initialProfile.email}
          disabled
          className="bg-slate-50 text-slate-500"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="prof-fullName">Full Name (Shown on Badges)</Label>
          <Input
            id="prof-fullName"
            name="fullName"
            defaultValue={initialProfile.fullName}
            required
          />
          {state.fieldErrors?.fullName?.[0] ? (
            <p className="text-xs font-medium text-rose-700">
              {state.fieldErrors.fullName[0]}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prof-studyYear">Stage of Study</Label>
          <select
            id="prof-studyYear"
            name="studyYear"
            defaultValue={initialProfile.studyYear || STUDY_YEAR_OPTIONS[0]}
            className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[var(--brand-slate)] shadow-2xs focus:border-[var(--brand-maroon)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-maroon)]/25"
          >
            {STUDY_YEAR_OPTIONS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prof-institutionName">Medical College / Institution</Label>
        <Input
          id="prof-institutionName"
          name="institutionName"
          defaultValue={initialProfile.institutionName}
          required
        />
        {state.fieldErrors?.institutionName?.[0] ? (
          <p className="text-xs font-medium text-rose-700">
            {state.fieldErrors.institutionName[0]}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="prof-city">City</Label>
          <Input
            id="prof-city"
            name="city"
            defaultValue={initialProfile.city}
            placeholder="e.g., Bengaluru"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="prof-state">State / UT</Label>
          <Input
            id="prof-state"
            name="state"
            defaultValue={initialProfile.state}
            placeholder="e.g., Karnataka"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="prof-graphics">Hospital Experience Preference</Label>
          <select
            id="prof-graphics"
            name="graphicsPreference"
            defaultValue={initialProfile.graphicsPreference}
            className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[var(--brand-slate)] shadow-2xs focus:border-[var(--brand-maroon)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-maroon)]/25"
          >
            <option value="high_3d">High 3D Immersion</option>
            <option value="battery_saver_3d">Battery Saver 3D</option>
            <option value="accessible_2d">2D Accessible View</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prof-passportVisibility">
            Digital Skills Passport Visibility
          </Label>
          <select
            id="prof-passportVisibility"
            name="passportVisibility"
            defaultValue={initialProfile.passportVisibility}
            className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[var(--brand-slate)] shadow-2xs focus:border-[var(--brand-maroon)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-maroon)]/25"
          >
            <option value="private">Private (Default — Only You)</option>
            <option value="unlisted">Unlisted Verification Links Only</option>
            <option value="public">Public Skills Passport</option>
          </select>
        </div>
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Saving Profile...
          </>
        ) : (
          <>
            <Save className="h-4 w-4" />
            Save Profile &amp; Preferences
          </>
        )}
      </Button>
    </form>
  );
}
