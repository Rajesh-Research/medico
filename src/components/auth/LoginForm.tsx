"use client";

import * as React from "react";
import { useActionState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  LogIn,
} from "lucide-react";
import {
  loginStudentAction,
  requestPasswordResetAction,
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

interface LoginFormProps {
  supabaseConfigured: boolean;
  nextPath?: string;
  noticeMessage?: string;
  noticeVariant?: "maroon" | "success";
}

export function LoginForm({
  supabaseConfigured,
  nextPath = "/account",
  noticeMessage,
  noticeVariant = "maroon",
}: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginStudentAction,
    INITIAL_STATE
  );
  const [resetState, resetFormAction, isResetPending] = useActionState(
    requestPasswordResetAction,
    INITIAL_STATE
  );
  const [forgotMode, setForgotMode] = React.useState(false);
  const [emailInput, setEmailInput] = React.useState("");

  if (forgotMode) {
    return (
      <form action={resetFormAction} className="space-y-5" noValidate>
        {!supabaseConfigured ? (
          <Alert variant="warning">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Supabase Environment Not Connected</AlertTitle>
            <AlertDescription>
              Password reset emails activate once{" "}
              <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> are set in{" "}
              <code>.env.local</code>.
            </AlertDescription>
          </Alert>
        ) : null}

        {resetState.message ? (
          <Alert
            variant={resetState.ok ? "success" : "destructive"}
            data-testid="forgot-password-feedback"
          >
            {resetState.ok ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertCircle className="h-4 w-4" />
            )}
            <AlertTitle>
              {resetState.ok ? "Reset Link Requested" : "Reset Request Failed"}
            </AlertTitle>
            <AlertDescription>{resetState.message}</AlertDescription>
          </Alert>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="reset-email">Account Email Address</Label>
          <Input
            id="reset-email"
            name="email"
            type="email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="name@example.edu"
            required
            autoComplete="email"
          />
          {resetState.fieldErrors?.email?.[0] ? (
            <p className="text-xs font-medium text-rose-300">
              {resetState.fieldErrors.email[0]}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isResetPending}
        >
          {isResetPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending Reset Link...
            </>
          ) : (
            <>
              <KeyRound className="h-4 w-4" />
              Send Reset Link
            </>
          )}
        </Button>

        <div className="text-center">
          <button
            type="button"
            onClick={() => setForgotMode(false)}
            className="text-sm font-semibold text-[#86C232] hover:underline"
          >
            &larr; Back to Sign In
          </button>
        </div>
      </form>
    );
  }

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <input type="hidden" name="next" value={nextPath} />

      {!supabaseConfigured ? (
        <Alert variant="warning">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Supabase Environment Not Connected</AlertTitle>
          <AlertDescription>
            Live sign-in activates once <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> are set in{" "}
            <code>.env.local</code>.
          </AlertDescription>
        </Alert>
      ) : null}

      {noticeMessage ? (
        <Alert variant={noticeVariant}>
          {noticeVariant === "success" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertTitle>
            {noticeVariant === "success"
              ? "Password Updated"
              : "Authentication Notice"}
          </AlertTitle>
          <AlertDescription>{noticeMessage}</AlertDescription>
        </Alert>
      ) : null}

      {state.message ? (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Sign-In Failed</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="login-email">Email Address</Label>
        <Input
          id="login-email"
          name="email"
          type="email"
          value={emailInput}
          onChange={(e) => setEmailInput(e.target.value)}
          placeholder="name@example.edu"
          required
          autoComplete="email"
        />
        {state.fieldErrors?.email?.[0] ? (
          <p className="text-xs font-medium text-rose-300">
            {state.fieldErrors.email[0]}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="login-password">Password</Label>
          <button
            type="button"
            data-testid="forgot-password-toggle"
            onClick={() => setForgotMode(true)}
            className="text-xs font-semibold text-[#86C232] hover:underline"
          >
            Forgot password?
          </button>
        </div>
        <Input
          id="login-password"
          name="password"
          type="password"
          placeholder="Enter your password"
          required
          autoComplete="current-password"
        />
        {state.fieldErrors?.password?.[0] ? (
          <p className="text-xs font-medium text-rose-300">
            {state.fieldErrors.password[0]}
          </p>
        ) : null}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isPending}>
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Signing In...
          </>
        ) : (
          <>
            <LogIn className="h-4 w-4" />
            Sign In
          </>
        )}
      </Button>

      <p className="text-center text-sm text-[#D4D7D9]">
        New to AVEERANEX AI-Ready Medico 2030?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#86C232] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
