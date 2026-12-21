import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET as authCallbackGet } from "@/app/auth/callback/route";
import { updateSupabaseSession } from "@/lib/supabase/middleware";

describe("Auth Callback & Expired Email Link Handling", () => {
  it("redirects otp_expired / access_denied callback errors cleanly to /login?notice=email_link_used", async () => {
    const req = new NextRequest(
      "https://medico.aveeranex.com/auth/callback?error=access_denied&error_code=otp_expired"
    );
    const res = await authCallbackGet(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "https://medico.aveeranex.com/login?notice=email_link_used"
    );
  });

  it("redirects requests missing both code and token_hash to /login?error=missing_auth_code", async () => {
    const req = new NextRequest("https://medico.aveeranex.com/auth/callback");
    const res = await authCallbackGet(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "https://medico.aveeranex.com/login?error=missing_auth_code"
    );
  });

  it("rejects invalid OTP types on token_hash links cleanly", async () => {
    const req = new NextRequest(
      "https://medico.aveeranex.com/auth/callback?token_hash=abc123&type=invalid_type"
    );
    const res = await authCallbackGet(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "https://medico.aveeranex.com/login?error=auth_callback_failed"
    );
  });

  it("redirects /?error=access_denied&error_code=otp_expired in middleware to /login?notice=email_link_used", async () => {
    const req = new NextRequest(
      "https://medico.aveeranex.com/?error=access_denied&error_code=otp_expired",
      {
        headers: {
          "x-forwarded-host": "medico.aveeranex.com",
          "x-forwarded-proto": "https",
        },
      }
    );
    const res = await updateSupabaseSession(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "https://medico.aveeranex.com/login?notice=email_link_used"
    );
  });
});
