import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext) return "/account";
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return "/account";
  }
  return trimmed;
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextPath = getSafeNextPath(searchParams.get("next"));

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_auth_code`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/login?notice=supabase_unconfigured`);
  }

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
  }

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", data.user.id)
    .maybeSingle();

  if (!existingProfile) {
    const { data: studentRole } = await supabase
      .from("roles")
      .select("id")
      .eq("slug", "student")
      .single();

    if (studentRole) {
      const metadata = data.user.user_metadata ?? {};
      const fullName =
        typeof metadata.full_name === "string" ? metadata.full_name : "";
      const phone =
        typeof metadata.phone === "string" ? metadata.phone : "";
      const institutionName =
        typeof metadata.institution_name === "string"
          ? metadata.institution_name
          : "";
      const studyYear =
        typeof metadata.study_year === "string" ? metadata.study_year : "";
      const address =
        typeof metadata.address === "string" ? metadata.address : "";
      const city = typeof metadata.city === "string" ? metadata.city : "";
      const state = typeof metadata.state === "string" ? metadata.state : "";
      const country =
        typeof metadata.country === "string" && metadata.country.trim()
          ? metadata.country.trim()
          : "India";
      const pinCode =
        typeof metadata.pin_code === "string" ? metadata.pin_code : "";

      await supabase.from("profiles").insert({
        id: data.user.id,
        role_id: studentRole.id,
        email: data.user.email ?? "",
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
        passport_slug: `dwc-${data.user.id.replace(/-/g, "").slice(0, 8)}`,
        onboarding_completed: Boolean(fullName && institutionName),
      });
    }
  }

  return NextResponse.redirect(`${origin}${nextPath}`);
}
