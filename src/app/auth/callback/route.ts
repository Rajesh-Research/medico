import type { EmailOtpType, User } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALLOWED_OTP_TYPES = new Set<string>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

function getSafeNextPath(rawNext: string | null, fallback = "/account"): string {
  if (!rawNext) return fallback;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  return trimmed;
}

function getRequestOrigin(request: NextRequest): string {
  const hostHeader =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (hostHeader) {
    const cleanHost = hostHeader.split(",")[0].trim();
    const protoHeader = (
      request.headers.get("x-forwarded-proto") ??
      request.nextUrl.protocol.replace(/:$/, "")
    )
      .split(",")[0]
      .trim();
    if (cleanHost) {
      return `${protoHeader || "https"}://${cleanHost}`;
    }
  }
  return new URL(request.url).origin;
}

async function ensureProfileExists(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  user: User
) {
  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", user.id)
    .maybeSingle();

  if (existingProfile) {
    return;
  }

  const { data: studentRole } = await supabase
    .from("roles")
    .select("id")
    .eq("slug", "student")
    .single();

  if (!studentRole) {
    return;
  }

  const metadata = user.user_metadata ?? {};
  const fullName =
    typeof metadata.full_name === "string" ? metadata.full_name : "";
  const phone = typeof metadata.phone === "string" ? metadata.phone : "";
  const institutionName =
    typeof metadata.institution_name === "string"
      ? metadata.institution_name
      : "";
  const studyYear =
    typeof metadata.study_year === "string" && metadata.study_year.trim()
      ? metadata.study_year.trim()
      : "MBBS Year 3";
  const address = typeof metadata.address === "string" ? metadata.address : "";
  const city = typeof metadata.city === "string" ? metadata.city : "";
  const state = typeof metadata.state === "string" ? metadata.state : "";
  const country =
    typeof metadata.country === "string" && metadata.country.trim()
      ? metadata.country.trim()
      : "India";
  const pinCode =
    typeof metadata.pin_code === "string" ? metadata.pin_code : "";

  await supabase.from("profiles").insert({
    id: user.id,
    role_id: studentRole.id,
    email: user.email ?? "",
    full_name: fullName,
    phone,
    institution_name: institutionName,
    study_year: studyYear,
    address,
    city,
    state,
    country,
    pin_code: pinCode,
    passport_visibility: "private",
    passport_slug: `dwc-${user.id.replace(/-/g, "").slice(0, 8)}`,
    onboarding_completed: Boolean(fullName && institutionName),
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const origin = getRequestOrigin(request);
  const errorCode = searchParams.get("error_code");
  const errorParam = searchParams.get("error");

  if (errorCode === "otp_expired" || errorParam === "access_denied") {
    const requestedNext = getSafeNextPath(searchParams.get("next"), "");
    if (requestedNext === "/reset-password") {
      return NextResponse.redirect(`${origin}/login?error=recovery_link_expired`);
    }
    return NextResponse.redirect(`${origin}/login?notice=email_link_used`);
  }

  const tokenHash = searchParams.get("token_hash");
  const rawType = searchParams.get("type");
  const code = searchParams.get("code");

  if (tokenHash) {
    if (!rawType || !ALLOWED_OTP_TYPES.has(rawType)) {
      return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
    }
  } else if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_auth_code`);
  }

  const otpType = tokenHash ? (rawType as EmailOtpType) : null;
  const fallbackNext = otpType === "recovery" ? "/reset-password" : "/account";
  const nextPath = getSafeNextPath(searchParams.get("next"), fallbackNext);

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/login?notice=supabase_unconfigured`);
  }

  const authResult =
    tokenHash && otpType
      ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type: otpType })
      : await supabase.auth.exchangeCodeForSession(code as string);

  if (!authResult.error && authResult.data.user) {
    await ensureProfileExists(supabase, authResult.data.user);
    return NextResponse.redirect(`${origin}${nextPath}`);
  }

  const initialErrorMessage = authResult.error?.message ?? "";
  if (
    tokenHash &&
    otpType &&
    otpType !== "recovery" &&
    /expired|invalid|already used|otp|not found/i.test(initialErrorMessage)
  ) {
    const recoveryResult = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: "recovery",
    });
    if (!recoveryResult.error && recoveryResult.data.user) {
      await ensureProfileExists(supabase, recoveryResult.data.user);
      return NextResponse.redirect(`${origin}/reset-password`);
    }
  }

  const {
    data: { user: existingUser },
  } = await supabase.auth.getUser();
  if (existingUser) {
    await ensureProfileExists(supabase, existingUser);
    return NextResponse.redirect(`${origin}${nextPath}`);
  }

  if (otpType === "recovery" || nextPath === "/reset-password") {
    return NextResponse.redirect(`${origin}/login?error=recovery_link_expired`);
  }

  if (/expired|invalid|already used|otp|not found/i.test(initialErrorMessage)) {
    return NextResponse.redirect(`${origin}/login?notice=email_link_used`);
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
