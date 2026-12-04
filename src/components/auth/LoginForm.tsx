"use client";

import * as React from "react";
import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, Loader2, LogIn } from "lucide-react";
import { loginStudentAction, type AuthActionState } from "@/lib/actions/auth";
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
}

export function LoginForm({
  supabaseConfigured,
  nextPath = "/account",
  noticeMessage,
}: LoginFormProps) {
  const [state, formAction, isPending] = useActionState(
    loginStudentAction,
    INITIAL_STATE
  );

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
        <Alert variant="maroon">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Authentication Notice</AlertTitle>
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
          placeholder="student@example.edu"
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
        <Label htmlFor="login-password">Password</Label>
        <Input
          id="login-password"
          name="password"
          type="password"
          placeholder="Enter your password"
          required
          autoComplete="current-password"
        />
        {state.fieldErrors?.password?.[0] ? (
          <p className="text-xs font-medium text-rose-700">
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

      <p className="text-center text-sm text-slate-600">
        New to AVEERANEX Digital White Coat?{" "}
        <Link
          href="/register"
          className="font-semibold text-[var(--brand-maroon)] hover:underline"
        >
          Register as a student
        </Link>
      </p>
    </form>
  );
}
