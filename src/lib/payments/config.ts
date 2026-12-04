import { COMPANY_INFO } from "@/data/catalog";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export interface GstSupplierInfo {
  legalName: string;
  productName: string;
  sacCode: string;
  gstRatePercent: number;
  gstin: string;
  country: string;
  supportEmail: string;
}

export function getGstSupplierInfo(): GstSupplierInfo {
  const configuredGstin = process.env.NEXT_PUBLIC_AVEERANEX_GSTIN?.trim();
  return {
    legalName: COMPANY_INFO.legalName,
    productName: COMPANY_INFO.productName,
    sacCode: "999293",
    gstRatePercent: 18,
    gstin:
      configuredGstin && configuredGstin.length > 0
        ? configuredGstin
        : "GSTIN Allocation Pending (India)",
    country: COMPANY_INFO.country,
    supportEmail: COMPANY_INFO.supportEmail,
  };
}

export const GST_SUPPLIER_INFO: GstSupplierInfo = getGstSupplierInfo();

export const SANDBOX_RAZORPAY_DEFAULTS = {
  keyId: "rzp_test_aveeranex_sandbox",
  keySecret: "aveeranex_sandbox_secret_2040",
  webhookSecret: "aveeranex_sandbox_webhook_secret_2040",
} as const;

export function isRazorpayLiveConfigured(): boolean {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  return (
    Boolean(keyId) &&
    Boolean(keySecret) &&
    keyId !== "rzp_test_your_key_id" &&
    keySecret !== "your_razorpay_key_secret"
  );
}

export function isPaymentSandboxMode(): boolean {
  return !isRazorpayLiveConfigured() || !isSupabaseConfigured();
}

export function isLiveDbMissingRazorpayConfig(): boolean {
  return isSupabaseConfigured() && !isRazorpayLiveConfigured();
}

export interface RazorpayServerSecrets {
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  mode: "live" | "sandbox";
}

export function getRazorpayServerSecrets(): RazorpayServerSecrets {
  if (isRazorpayLiveConfigured()) {
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET!.trim();
    const rawWebhook = process.env.RAZORPAY_WEBHOOK_SECRET?.trim();
    const webhookSecret =
      rawWebhook && rawWebhook !== "your_razorpay_webhook_secret"
        ? rawWebhook
        : keySecret;

    return {
      keyId,
      keySecret,
      webhookSecret,
      mode: "live",
    };
  }

  return {
    keyId: SANDBOX_RAZORPAY_DEFAULTS.keyId,
    keySecret: SANDBOX_RAZORPAY_DEFAULTS.keySecret,
    webhookSecret:
      process.env.RAZORPAY_WEBHOOK_SECRET?.trim() &&
      process.env.RAZORPAY_WEBHOOK_SECRET.trim() !== "your_razorpay_webhook_secret"
        ? process.env.RAZORPAY_WEBHOOK_SECRET.trim()
        : SANDBOX_RAZORPAY_DEFAULTS.webhookSecret,
    mode: "sandbox",
  };
}
