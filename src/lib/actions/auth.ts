"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  forgotPasswordSchema,
  loginSchema,
  profileUpdateSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validators/auth";

export interface AuthActionState {
  ok: boolean;
  message: string;
  requiresEmailConfirmation?: boolean;
  fieldErrors?: Record<string, string[]>;
}

export interface ProfileActionState {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

function sanitizeRedirectPath(rawNext: string | undefined): string {
  if (!rawNext) return "/account";
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return "/account";
  }
  return trimmed;
}

export async function registerStudentAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const rawInput = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    institutionName: String(formData.get("institutionName") ?? ""),
    studyYear: String(formData.get("studyYear") ?? ""),
    address: String(formData.get("address") ?? ""),
    city: String(formData.get("city") ?? ""),
    state: String(formData.get("state") ?? ""),
    country: String(formData.get("country") ?? "India"),
    pinCode: String(formData.get("pinCode") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
    acceptPolicies: formData.get("acceptPolicies") === "on",
  };

  const parsed = registerSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please review the highlighted registration fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message:
        "Supabase authentication is not configured yet in this local environment. Copy .env.example to .env.local, add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, and apply the SQL migrations in supabase/migrations/.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const env = getSupabaseEnv();
  if (!supabase || !env) {
    return {
      ok: false,
      message: "Unable to initialize Supabase server client.",
    };
  }

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${env.appUrl}/auth/callback?next=/account`,
      data: {
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
        institution_name: parsed.data.institutionName,
        study_year: parsed.data.studyYear,
        address: parsed.data.address,
        city: parsed.data.city,
        state: parsed.data.state,
        country: parsed.data.country,
        pin_code: parsed.data.pinCode,
      },
    },
  });

  if (error) {
    return {
      ok: false,
      message: error.message,
    };
  }

  if (data.session && data.user) {
    const { data: existingProfile } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", data.user.id)
      .maybeSingle();

    if (existingProfile) {
      await supabase
        .from("profiles")
        .update({
          full_name: parsed.data.fullName,
          phone: parsed.data.phone,
          institution_name: parsed.data.institutionName,
          study_year: parsed.data.studyYear,
          address: parsed.data.address,
          city: parsed.data.city,
          state: parsed.data.state,
          country: parsed.data.country,
          pin_code: parsed.data.pinCode,
          onboarding_completed: true,
        })
        .eq("id", data.user.id);
    } else {
      const { data: studentRole } = await supabase
        .from("roles")
        .select("id")
        .eq("slug", "student")
        .single();

      if (studentRole) {
        await supabase.from("profiles").insert({
          id: data.user.id,
          role_id: studentRole.id,
          email: parsed.data.email,
          full_name: parsed.data.fullName,
          phone: parsed.data.phone,
          institution_name: parsed.data.institutionName,
          study_year: parsed.data.studyYear,
          address: parsed.data.address,
          city: parsed.data.city,
          state: parsed.data.state,
          country: parsed.data.country,
          pin_code: parsed.data.pinCode,
          passport_visibility: "private",
          passport_slug: `dwc-${data.user.id.replace(/-/g, "").slice(0, 8)}`,
          onboarding_completed: true,
        });
      }
    }

    revalidatePath("/", "layout");
    redirect("/account");
  }

  return {
    ok: true,
    requiresEmailConfirmation: true,
    message:
      "Registration submitted! Check your email inbox for the Supabase confirmation link to activate your AI-Ready Medico 2030 account.",
  };
}

export async function loginStudentAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const rawInput = {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    next: String(formData.get("next") ?? "/account"),
  };

  const parsed = loginSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Enter a valid email address and password.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message:
        "Supabase authentication is not configured yet in this local environment. Copy .env.example to .env.local and add your Supabase URL and Anon Key to enable sign-in.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      message: "Unable to initialize Supabase server client.",
    };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      ok: false,
      message: error.message,
    };
  }

  const safeNext = sanitizeRedirectPath(parsed.data.next);
  revalidatePath("/", "layout");
  redirect(safeNext);
}

export async function updateProfileAction(
  _prevState: ProfileActionState,
  formData: FormData
): Promise<ProfileActionState> {
  const rawInput = {
    fullName: String(formData.get("fullName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    institutionName: String(formData.get("institutionName") ?? ""),
    studyYear: String(formData.get("studyYear") ?? ""),
    address: String(formData.get("address") ?? ""),
    city: String(formData.get("city") ?? ""),
    state: String(formData.get("state") ?? ""),
    country: String(formData.get("country") ?? "India").trim() || "India",
    pinCode: String(formData.get("pinCode") ?? ""),
    graphicsPreference: String(
      formData.get("graphicsPreference") ?? "high_3d"
    ),
    passportVisibility: String(
      formData.get("passportVisibility") ?? "private"
    ),
  };

  const parsed = profileUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please review the highlighted profile fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message: "Supabase is not configured in this environment.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      message: "Unable to connect to Supabase.",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      ok: false,
      message: "Your session has expired. Please sign in again.",
    };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName,
      phone: parsed.data.phone,
      institution_name: parsed.data.institutionName,
      study_year: parsed.data.studyYear,
      address: parsed.data.address,
      city: parsed.data.city,
      state: parsed.data.state,
      country: parsed.data.country,
      pin_code: parsed.data.pinCode,
      graphics_preference: parsed.data.graphicsPreference,
      passport_visibility: parsed.data.passportVisibility,
      onboarding_completed: true,
    })
    .eq("id", user.id);

  if (error) {
    return {
      ok: false,
      message: error.message,
    };
  }

  revalidatePath("/account");
  return {
    ok: true,
    message: "Profile and Digital Skills Passport settings updated.",
  };
}

export async function requestPasswordResetAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const rawEmail = String(formData.get("email") ?? "");
  const parsed = forgotPasswordSchema.safeParse({ email: rawEmail });
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.flatten().fieldErrors.email?.[0] ??
        "Enter the email address for your account.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message:
        "Password reset emails activate once NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are configured in .env.local.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const env = getSupabaseEnv();
  if (!supabase || !env) {
    return {
      ok: false,
      message: "Unable to initialize Supabase authentication client.",
    };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${env.appUrl}/auth/callback?next=/reset-password`,
    }
  );

  if (error) {
    return {
      ok: false,
      message: error.message,
    };
  }

  return {
    ok: true,
    message:
      "If an account exists for that email address, a password reset link has been sent. Check your inbox to choose a new password.",
  };
}

export async function updatePasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const rawInput = {
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  };

  const parsed = resetPasswordSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please review the highlighted password fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      message:
        "Supabase authentication is not configured yet in this local environment.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      message: "Unable to initialize Supabase server client.",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return {
      ok: false,
      message:
        "Your password reset link has expired or is invalid. Request a new reset link on the Sign In page.",
    };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return {
      ok: false,
      message: error.message,
    };
  }

  revalidatePath("/", "layout");
  redirect("/login?notice=password_updated");
}

export async function logoutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
  }

  revalidatePath("/", "layout");
  redirect("/");
}
