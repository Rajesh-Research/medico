import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/lib/supabase/database.types";
import { getSupabaseEnv } from "@/lib/supabase/env";

const PROTECTED_PREFIXES = ["/account"];
const AUTH_REQUIRED_PREFIXES = [
  "/account",
  "/checkout",
  "/payments",
  "/dashboard",
  "/admin",
];

function buildSameOriginLoginUrl(
  request: NextRequest,
  searchParams: Record<string, string>
) {
  const hostHeader =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const protoHeader = (
    request.headers.get("x-forwarded-proto") ??
    request.nextUrl.protocol.replace(/:$/, "")
  )
    .split(",")[0]
    .trim();
  const origin = hostHeader
    ? `${protoHeader}://${hostHeader.split(",")[0].trim()}`
    : request.nextUrl.origin;
  const loginUrl = new URL("/login", origin);
  for (const [key, value] of Object.entries(searchParams)) {
    loginUrl.searchParams.set(key, value);
  }
  return loginUrl;
}

export async function updateSupabaseSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (
    pathname === "/" &&
    (request.nextUrl.searchParams.get("error_code") === "otp_expired" ||
      request.nextUrl.searchParams.get("error") === "access_denied")
  ) {
    return NextResponse.redirect(
      buildSameOriginLoginUrl(request, { notice: "email_link_used" })
    );
  }

  const env = getSupabaseEnv();
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isAuthRequired =
    pathname === "/passport" ||
    AUTH_REQUIRED_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

  if (!env) {
    if (isProtected) {
      return NextResponse.redirect(
        buildSameOriginLoginUrl(request, {
          next: pathname,
          notice: "supabase_unconfigured",
        })
      );
    }
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(env.url, env.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isAuthRequired && !user) {
    const nextPath = request.nextUrl.search
      ? `${pathname}${request.nextUrl.search}`
      : pathname;
    return NextResponse.redirect(
      buildSameOriginLoginUrl(request, {
        next: nextPath,
      })
    );
  }

  return response;
}
