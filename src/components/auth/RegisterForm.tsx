"use client";

import * as React from "react";
import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import {
  registerStudentAction,
  type AuthActionState,
} from "@/lib/actions/auth";
import { STUDY_YEAR_GROUPS } from "@/lib/validators/auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL_STATE: AuthActionState = {
  ok: false,
  message: "",
};

interface RegisterFormProps {
  supabaseConfigured: boolean;
}

export function RegisterForm({ supabaseConfigured }: RegisterFormProps) {
  const [state, formAction, isPending] = useActionState(
    registerStudentAction,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {!supabaseConfigured ? (
        <Alert variant="warning">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Local Supabase Setup Needed for Live Auth</AlertTitle>
          <AlertDescription>
            Environment keys in <code>.env.local</code> are not set yet. You
            can test validation now; add{" "}
            <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to save registrations in
            Supabase Auth.
          </AlertDescription>
        </Alert>
      ) : null}

      {state.message ? (
        <Alert variant={state.ok ? "success" : "destructive"}>
          {state.ok ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertTitle>
            {state.ok ? "Registration Submitted" : "Unable to Register"}
          </AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="reg-fullName">Full Name</Label>
        <Input
          id="reg-fullName"
          name="fullName"
          type="text"
          placeholder="e.g., Dr. Tapaswi S"
          required
          autoComplete="name"
        />
        {state.fieldErrors?.fullName?.[0] ? (
          <p className="text-xs font-medium text-rose-700">
            {state.fieldErrors.fullName[0]}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="reg-email">Academic or Personal Email</Label>
          <Input
            id="reg-email"
            name="email"
            type="email"
            placeholder="ananya.sharma@example.edu"
            required
            autoComplete="email"
          />
          {state.fieldErrors?.email?.[0] ? (
            <p className="text-xs font-medium text-rose-700">
              {state.fieldErrors.email[0]}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-phone">Contact Number</Label>
          <Input
            id="reg-phone"
            name="phone"
            type="tel"
            placeholder="e.g., +91 98765 43210"
            required
            autoComplete="tel"
          />
          {state.fieldErrors?.phone?.[0] ? (
            <p className="text-xs font-medium text-rose-700">
              {state.fieldErrors.phone[0]}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="reg-institutionName">
            Medical College / Institution
          </Label>
          <Input
            id="reg-institutionName"
            name="institutionName"
            type="text"
            placeholder="e.g., Government Medical College"
            required
          />
          {state.fieldErrors?.institutionName?.[0] ? (
            <p className="text-xs font-medium text-rose-700">
              {state.fieldErrors.institutionName[0]}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-studyYear">Current Stage of Study</Label>
          <select
            id="reg-studyYear"
            name="studyYear"
            defaultValue="MBBS Year 1"
            required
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
            <p className="text-xs font-medium text-rose-700">
              {state.fieldErrors.studyYear[0]}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="reg-address">Address</Label>
        <Input
          id="reg-address"
          name="address"
          type="text"
          placeholder="Street address, hostel or apartment, locality"
          required
          autoComplete="street-address"
        />
        {state.fieldErrors?.address?.[0] ? (
          <p className="text-xs font-medium text-rose-700">
            {state.fieldErrors.address[0]}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="reg-city">City</Label>
          <Input
            id="reg-city"
            name="city"
            type="text"
            placeholder="e.g., Bengaluru"
            required
            autoComplete="address-level2"
          />
          {state.fieldErrors?.city?.[0] ? (
            <p className="text-xs font-medium text-rose-700">
              {state.fieldErrors.city[0]}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-state">State</Label>
          <Input
            id="reg-state"
            name="state"
            type="text"
            placeholder="e.g., Karnataka"
            required
            autoComplete="address-level1"
          />
          {state.fieldErrors?.state?.[0] ? (
            <p className="text-xs font-medium text-rose-700">
              {state.fieldErrors.state[0]}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="reg-country">Country</Label>
          <Input
            id="reg-country"
            name="country"
            type="text"
            defaultValue="India"
            placeholder="e.g., India"
            required
            autoComplete="country-name"
          />
          {state.fieldErrors?.country?.[0] ? (
            <p className="text-xs font-medium text-rose-700">
              {state.fieldErrors.country[0]}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-pinCode">Pin Code</Label>
          <Input
            id="reg-pinCode"
            name="pinCode"
            type="text"
            placeholder="e.g., 560001"
            required
            autoComplete="postal-code"
          />
          {state.fieldErrors?.pinCode?.[0] ? (
            <p className="text-xs font-medium text-rose-700">
              {state.fieldErrors.pinCode[0]}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="reg-password">Password</Label>
          <Input
            id="reg-password"
            name="password"
            type="password"
            placeholder="Min. 8 chars with a number"
            required
            autoComplete="new-password"
          />
          {state.fieldErrors?.password?.[0] ? (
            <p className="text-xs font-medium text-rose-700">
              {state.fieldErrors.password[0]}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reg-confirmPassword">Confirm Password</Label>
          <Input
            id="reg-confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="Re-enter password"
            required
            autoComplete="new-password"
          />
          {state.fieldErrors?.confirmPassword?.[0] ? (
            <p className="text-xs font-medium text-rose-700">
              {state.fieldErrors.confirmPassword[0]}
            </p>
          ) : null}
        </div>
      </div>

      <div className="rounded-xl border border-[#474B4F] bg-[#1B1E21] p-3.5">
        <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-[#E6E9EB]">
          <input
            type="checkbox"
            name="acceptPolicies"
            className="mt-0.5 h-4 w-4 rounded border-[#6B6E70] accent-[#86C232]"
          />
          <span>
            I understand that AVEERANEX AI-Ready Medico 2030 is an{" "}
            <strong className="text-[#FFFFFF]">AI literacy &amp; digital workflow education program</strong>{" "}
            (not clinical certification), uses synthetic scenarios only, keeps my
            Digital Skills Passport private by default, and is governed by the{" "}
            <Link
              href="/terms"
              className="font-semibold text-[#86C232] underline"
            >
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link
              href="/privacy"
              className="font-semibold text-[#86C232] underline"
            >
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        {state.fieldErrors?.acceptPolicies?.[0] ? (
          <p className="mt-2 text-xs font-medium text-rose-300">
            {state.fieldErrors.acceptPolicies[0]}
          </p>
        ) : null}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Creating Account...
          </>
        ) : (
          <>
            <ShieldCheck className="h-4 w-4" />
            Create Account
          </>
        )}
      </Button>

      <p className="text-center text-sm text-[#D4D7D9]">
        Already registered?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#86C232] hover:underline"
        >
          Sign in to your account
        </Link>
      </p>
    </form>
  );
}
