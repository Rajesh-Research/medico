import { afterEach, describe, expect, it } from "vitest";
import { GET as healthGet } from "@/app/api/health/route";
import { POST as ordersPost } from "@/app/api/payments/orders/route";
import { POST as sandboxCompletePost } from "@/app/api/payments/sandbox/complete/route";
import { POST as verifyPost } from "@/app/api/payments/verify/route";
import { POST as webhookPost } from "@/app/api/payments/webhook/route";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { getCanonicalAppUrl } from "@/lib/app-url";

const TRACKED_ENV_KEYS = [
  "NEXT_PUBLIC_APP_URL",
  "VERCEL_PROJECT_PRODUCTION_URL",
  "VERCEL_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "NEXT_PUBLIC_RAZORPAY_KEY_ID",
  "RAZORPAY_KEY_SECRET",
  "RAZORPAY_WEBHOOK_SECRET",
] as const;

const ENV_SNAPSHOT = new Map<string, string | undefined>(
  TRACKED_ENV_KEYS.map((key) => [key, process.env[key]])
);

function restoreTrackedEnv(): void {
  for (const key of TRACKED_ENV_KEYS) {
    const original = ENV_SNAPSHOT.get(key);
    if (original === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = original;
    }
  }
}

describe("Production Readiness, Canonical URLs & Fail-Closed Payment Guards", () => {
  afterEach(() => {
    restoreTrackedEnv();
  });

  it("resolves canonical URL precedence: NEXT_PUBLIC_APP_URL > VERCEL_PROJECT_PRODUCTION_URL > VERCEL_URL > localhost", () => {
    delete process.env.NEXT_PUBLIC_APP_URL;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    delete process.env.VERCEL_URL;
    expect(getCanonicalAppUrl()).toBe("http://localhost:3000");

    process.env.VERCEL_URL = "dwc-preview-123.vercel.app";
    expect(getCanonicalAppUrl()).toBe("https://dwc-preview-123.vercel.app");

    process.env.VERCEL_PROJECT_PRODUCTION_URL = "dwc.aveeranex.com";
    expect(getCanonicalAppUrl()).toBe("https://dwc.aveeranex.com");

    process.env.NEXT_PUBLIC_APP_URL = "https://www.aveeranex.com/";
    expect(getCanonicalAppUrl()).toBe("https://www.aveeranex.com");
  });

  it("serves non-cached GET /api/health with status ok, zero runtime LLM flag, and no exposed secrets", async () => {
    process.env.SUPABASE_SERVICE_ROLE_KEY = "super_secret_service_role_value";
    process.env.RAZORPAY_KEY_SECRET = "super_secret_razorpay_value";
    process.env.RAZORPAY_WEBHOOK_SECRET = "super_secret_webhook_value";

    const response = await healthGet();
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store, max-age=0");

    const text = await response.text();
    expect(text).not.toContain("super_secret_service_role_value");
    expect(text).not.toContain("super_secret_razorpay_value");
    expect(text).not.toContain("super_secret_webhook_value");

    const json = JSON.parse(text) as {
      status: string;
      service: string;
      runtimeLlmEnabled: boolean;
      checks: {
        supabaseConfigured: boolean;
        razorpayLiveConfigured: boolean;
        paymentSandboxMode: boolean;
        liveProductionReady: boolean;
      };
    };

    expect(json.status).toBe("ok");
    expect(json.service).toBe("aveeranex-digital-white-coat");
    expect(json.runtimeLlmEnabled).toBe(false);
    expect(typeof json.checks.supabaseConfigured).toBe("boolean");
    expect(typeof json.checks.razorpayLiveConfigured).toBe("boolean");
    expect(typeof json.checks.paymentSandboxMode).toBe("boolean");
    expect(typeof json.checks.liveProductionReady).toBe("boolean");
  });

  it("generates robots rules and full public sitemap from canonical URL", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://dwc.aveeranex.com";

    const robotsConfig = robots();
    const firstRule = Array.isArray(robotsConfig.rules)
      ? robotsConfig.rules[0]
      : robotsConfig.rules;

    expect(robotsConfig.sitemap).toBe("https://dwc.aveeranex.com/sitemap.xml");
    expect(firstRule.allow).toEqual(expect.arrayContaining(["/", "/verify/"]));
    expect(firstRule.disallow).toEqual(
      expect.arrayContaining([
        "/admin",
        "/api/",
        "/account",
        "/checkout",
        "/payments",
        "/dashboard",
        "/passport",
      ])
    );

    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls).toEqual([
      "https://dwc.aveeranex.com",
      "https://dwc.aveeranex.com/about",
      "https://dwc.aveeranex.com/how-it-works",
      "https://dwc.aveeranex.com/levels",
      "https://dwc.aveeranex.com/pricing",
      "https://dwc.aveeranex.com/faq",
      "https://dwc.aveeranex.com/privacy",
      "https://dwc.aveeranex.com/terms",
      "https://dwc.aveeranex.com/refund-policy",
      "https://dwc.aveeranex.com/contact",
    ]);
  });

  it("fails closed on payment endpoints when live Supabase is active without Razorpay keys", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://prod-aveeranex.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "sb_publishable_prod_key_12345";
    delete process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_SECRET;

    const sandboxRes = await sandboxCompletePost(
      new Request("https://dwc.aveeranex.com/api/payments/sandbox/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: "ord_1", outcome: "success" }),
      })
    );
    expect(sandboxRes.status).toBe(403);
    expect(await sandboxRes.json()).toMatchObject({ error: "SANDBOX_DISABLED" });

    const ordersRes = await ordersPost(
      new Request("https://dwc.aveeranex.com/api/payments/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ levelCode: "L1" }),
      })
    );
    expect(ordersRes.status).toBe(503);
    expect(await ordersRes.json()).toMatchObject({
      error: "PAYMENTS_NOT_CONFIGURED",
    });

    const verifyRes = await verifyPost(
      new Request("https://dwc.aveeranex.com/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: "ord_1",
          razorpayOrderId: "order_1",
          razorpayPaymentId: "pay_1",
          razorpaySignature: "sig_1",
        }),
      })
    );
    expect(verifyRes.status).toBe(503);
    expect(await verifyRes.json()).toMatchObject({
      verified: false,
      error: "PAYMENTS_NOT_CONFIGURED",
    });

    const webhookRes = await webhookPost(
      new Request("https://dwc.aveeranex.com/api/payments/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "payment.captured" }),
      })
    );
    expect(webhookRes.status).toBe(503);
    expect(await webhookRes.json()).toMatchObject({
      error: "PAYMENTS_NOT_CONFIGURED",
    });
  });
});
