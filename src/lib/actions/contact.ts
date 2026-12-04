"use server";

import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { contactSchema } from "@/lib/validators/auth";

export interface ContactActionState {
  ok: boolean;
  message: string;
  persisted?: boolean;
  fieldErrors?: Record<string, string[]>;
}

export async function submitContactAction(
  _prevState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
  const rawInput = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
    institutionName: String(formData.get("institutionName") ?? ""),
    category: String(formData.get("category") ?? "general"),
    subject: String(formData.get("subject") ?? ""),
    message: String(formData.get("message") ?? ""),
    syntheticConfirmation: formData.get("syntheticConfirmation") === "on",
  };

  const parsed = contactSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      message: "Please complete all required inquiry fields accurately.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  if (!isSupabaseConfigured()) {
    return {
      ok: true,
      persisted: false,
      message:
        "Inquiry validated in local preview mode. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local to persist support tickets into PostgreSQL.",
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      ok: false,
      message: "Unable to initialize support submission client.",
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("support_requests").insert({
    user_id: user?.id ?? null,
    full_name: parsed.data.fullName,
    email: parsed.data.email,
    institution_name: parsed.data.institutionName ?? "",
    category: parsed.data.category,
    subject: parsed.data.subject,
    message: parsed.data.message,
  });

  if (error) {
    return {
      ok: false,
      message: `Unable to submit request: ${error.message}`,
    };
  }

  return {
    ok: true,
    persisted: true,
    message:
      "Thank you. Your inquiry has been logged with AVEERANEX Support and our team will respond to your email.",
  };
}
