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
import { STUDY_YEAR_GROUPS, STUDY_YEAR_OPTIONS } from "@/lib/validators/auth";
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
    phone: string;
    institutionName: string;
    studyYear: string;
    address: string;
    city: string;
    state: string;
    country: string;
    pinCode: string;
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="prof-email">Registered Email</Label>
          <Input
            id="prof-email"
            type="email"
            value={initialProfile.email}
            disabled
            className="bg-[#181B1E] text-[#B6BCC2]"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prof-phone">Contact Number</Label>
          <Input
            id="prof-phone"
            name="phone"
            type="tel"
            defaultValue={initialProfile.phone}
            placeholder="e.g., +91 98765 43210"
            autoComplete="tel"
          />
          {state.fieldErrors?.phone?.[0] ? (
            <p className="text-xs font-medium text-rose-300">
              {state.fieldErrors.phone[0]}
            </p>
          ) : null}
        </div>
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
            <p className="text-xs font-medium text-rose-300">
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
            className="flex h-10 w-full rounded-lg border border-[#474B4F] bg-[#1B1E21] px-3.5 py-2 text-sm text-[#FFFFFF] focus:border-[#86C232] focus:outline-none focus:ring-2 focus:ring-[#86C232]/25"
          >
            {STUDY_YEAR_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.options.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {state.fieldErrors?.studyYear?.[0] ? (
            <p className="text-xs font-medium text-rose-300">
              {state.fieldErrors.studyYear[0]}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prof-institutionName">
          Medical College / Institution
        </Label>
        <Input
          id="prof-institutionName"
          name="institutionName"
          defaultValue={initialProfile.institutionName}
          required
        />
        {state.fieldErrors?.institutionName?.[0] ? (
          <p className="text-xs font-medium text-rose-300">
            {state.fieldErrors.institutionName[0]}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="prof-address">Address</Label>
        <Input
          id="prof-address"
          name="address"
          defaultValue={initialProfile.address}
          placeholder="Street address, hostel or apartment, locality"
          autoComplete="street-address"
        />
        {state.fieldErrors?.address?.[0] ? (
          <p className="text-xs font-medium text-rose-300">
            {state.fieldErrors.address[0]}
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
            autoComplete="address-level2"
          />
          {state.fieldErrors?.city?.[0] ? (
            <p className="text-xs font-medium text-rose-300">
              {state.fieldErrors.city[0]}
            </p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="prof-state">State / UT</Label>
          <Input
            id="prof-state"
            name="state"
            defaultValue={initialProfile.state}
            placeholder="e.g., Karnataka"
            autoComplete="address-level1"
          />
          {state.fieldErrors?.state?.[0] ? (
            <p className="text-xs font-medium text-rose-300">
              {state.fieldErrors.state[0]}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="prof-country">Country</Label>
          <Input
            id="prof-country"
            name="country"
            defaultValue={initialProfile.country || "India"}
            placeholder="e.g., India"
            autoComplete="country-name"
          />
          {state.fieldErrors?.country?.[0] ? (
            <p className="text-xs font-medium text-rose-300">
              {state.fieldErrors.country[0]}
            </p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="prof-pinCode">Pin Code</Label>
          <Input
            id="prof-pinCode"
            name="pinCode"
            defaultValue={initialProfile.pinCode}
            placeholder="e.g., 560001"
            autoComplete="postal-code"
          />
          {state.fieldErrors?.pinCode?.[0] ? (
            <p className="text-xs font-medium text-rose-300">
              {state.fieldErrors.pinCode[0]}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="prof-graphics">Hospital Experience Preference</Label>
          <select
            id="prof-graphics"
            name="graphicsPreference"
            defaultValue={initialProfile.graphicsPreference}
            className="flex h-10 w-full rounded-lg border border-[#474B4F] bg-[#1B1E21] px-3.5 py-2 text-sm text-[#FFFFFF] focus:border-[#86C232] focus:outline-none focus:ring-2 focus:ring-[#86C232]/25"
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
            className="flex h-10 w-full rounded-lg border border-[#474B4F] bg-[#1B1E21] px-3.5 py-2 text-sm text-[#FFFFFF] focus:border-[#86C232] focus:outline-none focus:ring-2 focus:ring-[#86C232]/25"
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
