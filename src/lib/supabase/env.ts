import { getCanonicalAppUrl } from "@/lib/app-url";

export interface SupabaseEnvConfig {
  url: string;
  anonKey: string;
  appUrl: string;
}

function isValidHttpUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return (
      (parsed.protocol === "https:" || parsed.protocol === "http:") &&
      !value.includes("your-project-ref")
    );
  } catch {
    return false;
  }
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  return (
    isValidHttpUrl(url) &&
    Boolean(anonKey) &&
    anonKey !== "your-supabase-anon-key"
  );
}

export function getSupabaseEnv(): SupabaseEnvConfig | null {
  if (!isSupabaseConfigured()) {
    return null;
  }

  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
    appUrl: getCanonicalAppUrl(),
  };
}
