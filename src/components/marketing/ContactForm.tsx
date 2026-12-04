"use client";

import * as React from "react";
import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import {
  submitContactAction,
  type ContactActionState,
} from "@/lib/actions/contact";
import { CONTACT_CATEGORIES } from "@/lib/validators/auth";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const INITIAL_STATE: ContactActionState = {
  ok: false,
  message: "",
};

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(
    submitContactAction,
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
            {state.ok ? "Support Request Received" : "Submission Issue"}
          </AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="contact-fullName">Full Name</Label>
          <Input
            id="contact-fullName"
            name="fullName"
            placeholder="Your full name"
            required
          />
          {state.fieldErrors?.fullName?.[0] ? (
            <p className="text-xs font-medium text-rose-700">
              {state.fieldErrors.fullName[0]}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="contact-email">Reply Email</Label>
          <Input
            id="contact-email"
            name="email"
            type="email"
            placeholder="you@example.edu"
            required
          />
          {state.fieldErrors?.email?.[0] ? (
            <p className="text-xs font-medium text-rose-700">
              {state.fieldErrors.email[0]}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="contact-institutionName">
            Institution / College (Optional)
          </Label>
          <Input
            id="contact-institutionName"
            name="institutionName"
            placeholder="Medical college name"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="contact-category">Inquiry Category</Label>
          <select
            id="contact-category"
            name="category"
            defaultValue="general"
            className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-[var(--brand-slate)] shadow-2xs focus:border-[var(--brand-maroon)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-maroon)]/25"
          >
            {CONTACT_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-subject">Subject</Label>
        <Input
          id="contact-subject"
          name="subject"
          placeholder="Brief summary of your question"
          required
        />
        {state.fieldErrors?.subject?.[0] ? (
          <p className="text-xs font-medium text-rose-700">
            {state.fieldErrors.subject[0]}
          </p>
        ) : null}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          name="message"
          placeholder="Describe your question or support request. Do NOT include any real patient records or sensitive health identifiers."
          required
        />
        {state.fieldErrors?.message?.[0] ? (
          <p className="text-xs font-medium text-rose-700">
            {state.fieldErrors.message[0]}
          </p>
        ) : null}
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
        <label className="flex items-start gap-3 text-xs leading-relaxed text-amber-950 cursor-pointer">
          <input
            type="checkbox"
            name="syntheticConfirmation"
            className="mt-0.5 h-4 w-4 rounded border-amber-400 accent-[var(--brand-maroon)]"
          />
          <span>
            I confirm this message contains <strong>zero real patient data</strong>{" "}
            or clinical records and relates strictly to educational platform
            support.
          </span>
        </label>
        {state.fieldErrors?.syntheticConfirmation?.[0] ? (
          <p className="mt-2 text-xs font-medium text-rose-700">
            {state.fieldErrors.syntheticConfirmation[0]}
          </p>
        ) : null}
      </div>

      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isPending}>
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Inquiry...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Send Support Inquiry
          </>
        )}
      </Button>
    </form>
  );
}
