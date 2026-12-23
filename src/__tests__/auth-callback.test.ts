import { render, screen } from "@testing-library/react";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as authCallbackGet } from "@/app/auth/callback/route";
import LoginPage from "@/app/login/page";
import * as supabaseServer from "@/lib/supabase/server";
import { updateSupabaseSession } from "@/lib/supabase/middleware";

describe("Auth Callback & Expired Email Link Handling", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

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

  it("redirects otp_expired errors targeting /reset-password to /login?error=recovery_link_expired", async () => {
    const req = new NextRequest(
      "https://medico.aveeranex.com/auth/callback?error=access_denied&error_code=otp_expired&next=/reset-password"
    );
    const res = await authCallbackGet(req);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "https://medico.aveeranex.com/login?error=recovery_link_expired"
    );
  });

  it("falls back from type=signup to type=recovery on token_hash lookup failure and redirects to /reset-password", async () => {
    const verifyOtp = vi
      .fn()
      .mockResolvedValueOnce({
        data: { user: null, session: null },
        error: { message: "One-time token not found" },
      })
      .mockResolvedValueOnce({
        data: { user: { id: "user-123", email: "doc@example.com" }, session: {} },
        error: null,
      });
    const mockClient = {
      auth: {
        verifyOtp,
        getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
      },
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            maybeSingle: vi.fn().mockResolvedValue({ data: { id: "user-123" } }),
          })),
        })),
      })),
    };
    vi.spyOn(supabaseServer, "createSupabaseServerClient").mockResolvedValue(
      mockClient as unknown as Awaited<
        ReturnType<typeof supabaseServer.createSupabaseServerClient>
      >
    );

    const req = new NextRequest(
      "https://medico.aveeranex.com/auth/callback?token_hash=pkce_test123&type=signup&next=/account"
    );
    const res = await authCallbackGet(req);

    expect(verifyOtp).toHaveBeenNthCalledWith(1, {
      token_hash: "pkce_test123",
      type: "signup",
    });
    expect(verifyOtp).toHaveBeenNthCalledWith(2, {
      token_hash: "pkce_test123",
      type: "recovery",
    });
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "https://medico.aveeranex.com/reset-password"
    );
  });

  it("redirects failed type=recovery verification to /login?error=recovery_link_expired", async () => {
    const verifyOtp = vi.fn().mockResolvedValue({
      data: { user: null, session: null },
      error: { message: "One-time token not found" },
    });
    const mockClient = {
      auth: {
        verifyOtp,
        getUser: vi.fn().mockResolvedValue({ data: { user: null } }),
      },
    };
    vi.spyOn(supabaseServer, "createSupabaseServerClient").mockResolvedValue(
      mockClient as unknown as Awaited<
        ReturnType<typeof supabaseServer.createSupabaseServerClient>
      >
    );

    const req = new NextRequest(
      "https://medico.aveeranex.com/auth/callback?token_hash=pkce_expired&type=recovery&next=/reset-password"
    );
    const res = await authCallbackGet(req);

    expect(verifyOtp).toHaveBeenCalledTimes(1);
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "https://medico.aveeranex.com/login?error=recovery_link_expired"
    );
  });

  it("renders accurate alert titles on LoginPage for email_link_used and recovery_link_expired", async () => {
    const usedView = await LoginPage({
      searchParams: Promise.resolve({ notice: "email_link_used" }),
    });
    const { unmount } = render(usedView);
    expect(
      screen.getByText("Verification Link Used or Expired")
    ).toBeInTheDocument();
    expect(screen.queryByText("Password Updated")).not.toBeInTheDocument();
    unmount();

    const recoveryView = await LoginPage({
      searchParams: Promise.resolve({ error: "recovery_link_expired" }),
    });
    render(recoveryView);
    expect(
      screen.getByText("Password Reset Link Expired or Invalid")
    ).toBeInTheDocument();
    expect(screen.queryByText("Password Updated")).not.toBeInTheDocument();
  });
});
