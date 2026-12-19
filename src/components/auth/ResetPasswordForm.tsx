"use client";

import * as React from "react";
import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, KeyRound, Loader2 } from "lucide-react";
import {
  updatePasswordAction,
  type AuthActionState,
} from "@/lib/actions/auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const INITIAL_STATE: AuthActionState = {
  ok: false,
  message: "",
};

export function ResetPasswordForm({
  supabaseConfigured,
}: {
  supabaseConfigured: boolean;
}) {
  const [state, formAction, isPending] = useActionState(
    updatePasswordAction,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      {!supabaseConfigured ? (
        <Alert variant="warning">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Supabase Environment Not Connected</AlertTitle>
          <AlertDescription>
            Password updates require <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in{" "}
            <code>.env.local</code>.
          </AlertDescription>
        </Alert>
      ) : null}

      {state.message ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Password Update Failed</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="new-password">New Password</Label>
        <Input
          id="new-password"
          name="password"
          type="password"
          placeholder="Min. 8 chars with a number"
          required
          autoComplete="new-password"
        />
        {state.fieldErrors?.password?.[0] ? (
          <p className="text-xs font-medium text-rose-300">
            {state.fieldErrors.password[0]}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="confirm-new-password">Confirm New Password</Label>
        <Input
          id="confirm-new-password"
          name="confirmPassword"
          type="password"
          placeholder="Re-enter new password"
          required
          autoComplete="new-password"
        />
        {state.fieldErrors?.confirmPassword?.[0] ? (
          <p className="text-xs font-medium text-rose-300">
            {state.fieldErrors.confirmPassword[0]}
          </p>
        ) : null}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Updating Password...
          </>
        ) : (
          <>
            <KeyRound className="h-4 w-4" />
            Update Password
          </>
        )}
      </Button>

      <p className="text-center text-sm text-[#D4D7D9]">
        Remembered your password?{" "}
        <Link href="/login" className="font-semibold text-[#86C232] hover:underline">
          Back to Sign In
        </Link>
      </p>
    </form>
  );
}
