import { NextResponse } from "next/server";
import {
  isPaymentSandboxMode,
  isRazorpayLiveConfigured,
} from "@/lib/payments/config";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabaseConfigured = isSupabaseConfigured();
  const razorpayLiveConfigured = isRazorpayLiveConfigured();

  return NextResponse.json(
    {
      status: "ok",
      service: "aveeranex-digital-white-coat",
      runtimeLlmEnabled: false,
      environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? "development",
      region: process.env.VERCEL_REGION ?? "local",
      checks: {
        supabaseConfigured,
        razorpayLiveConfigured,
        paymentSandboxMode: isPaymentSandboxMode(),
        liveProductionReady: supabaseConfigured && razorpayLiveConfigured,
      },
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
