import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isLiveDbMissingRazorpayConfig } from "@/lib/payments/config";
import { verifyRazorpayWebhookSignature } from "@/lib/payments/razorpay";
import {
  getPaymentRepository,
  PaymentValidationError,
} from "@/lib/payments/store";
import { razorpayWebhookPayloadSchema } from "@/lib/validators/payments";

export async function POST(request: Request) {
  if (isLiveDbMissingRazorpayConfig()) {
    return NextResponse.json(
      {
        error: "PAYMENTS_NOT_CONFIGURED",
        message: "Live Razorpay webhook keys are required while production Supabase is active.",
      },
      { status: 503 }
    );
  }

  // Always read exact raw body text before any JSON parsing for HMAC integrity
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (
    !verifyRazorpayWebhookSignature({
      rawBody,
      signature,
    })
  ) {
    return NextResponse.json(
      {
        error: "INVALID_WEBHOOK_SIGNATURE",
        message: "Missing or invalid Razorpay webhook HMAC-SHA256 signature.",
      },
      { status: 400 }
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { error: "INVALID_JSON", message: "Webhook body must be valid JSON." },
      { status: 400 }
    );
  }

  const parsed = razorpayWebhookPayloadSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "INVALID_WEBHOOK_PAYLOAD",
        message:
          parsed.error.issues[0]?.message ?? "Invalid Razorpay webhook payload.",
      },
      { status: 400 }
    );
  }

  const headerEventId = request.headers.get("x-razorpay-event-id")?.trim();
  const eventId =
    headerEventId && headerEventId.length > 0
      ? headerEventId
      : crypto.createHash("sha256").update(rawBody, "utf8").digest("hex");

  try {
    const repo = getPaymentRepository();
    const result = await repo.processWebhookEvent({
      eventId,
      eventType: parsed.data.event,
      payload: parsed.data,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof PaymentValidationError) {
      return NextResponse.json(
        { error: error.code, message: error.message },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error ? error.message : "Webhook processing error.";
    return NextResponse.json(
      { error: "WEBHOOK_PROCESSING_FAILED", message },
      { status: 500 }
    );
  }
}
