import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCoursePaymentRepository } from "@/lib/courses/payments";
import {
  getRazorpayServerSecrets,
  isPaymentSandboxMode,
} from "@/lib/payments/config";
import { computeRazorpayPaymentSignature } from "@/lib/payments/razorpay";
import { resolveCurrentPaymentActor } from "@/lib/payments/store";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { sandboxCompleteInputSchema } from "@/lib/validators/payments";

export async function POST(request: Request) {
  if (isSupabaseConfigured() || !isPaymentSandboxMode()) {
    return NextResponse.json(
      {
        error: "SANDBOX_DISABLED",
        message:
          "Sandbox simulator is disabled when production auth/payments are active.",
      },
      { status: 403 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "INVALID_JSON", message: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const parsed = sandboxCompleteInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "INVALID_INPUT",
        message: parsed.error.issues[0]?.message ?? "Invalid sandbox request.",
      },
      { status: 400 }
    );
  }

  const actor = await resolveCurrentPaymentActor();
  if (!actor) {
    return NextResponse.json(
      { error: "UNAUTHORIZED", message: "Authentication required." },
      { status: 401 }
    );
  }

  const repo = getCoursePaymentRepository();
  const existing = await repo.getOrderByIdForUser(
    actor.userId,
    parsed.data.orderId
  );
  if (!existing) {
    return NextResponse.json(
      { error: "ORDER_NOT_FOUND", message: "Course order not found." },
      { status: 404 }
    );
  }

  if (parsed.data.outcome === "failed") {
    const failedPaymentId = `pay_pe_fail_${crypto.randomBytes(6).toString("hex")}`;
    const recorded = await repo.recordFailedPayment({
      userId: actor.userId,
      orderId: existing.order.id,
      razorpayPaymentId: failedPaymentId,
      method: parsed.data.method,
      amountPaise: existing.order.totalAmountPaise,
      currency: "INR",
      rawPayload: { sandbox: true, outcome: "failed" },
    });
    return NextResponse.json(
      {
        outcome: "failed",
        order: recorded.order,
        payment: recorded.payment,
      },
      { status: 200 }
    );
  }

  const secrets = getRazorpayServerSecrets();
  const razorpayPaymentId = `pay_pe_sandbox_${crypto.randomBytes(7).toString("hex")}`;
  const validSignature = computeRazorpayPaymentSignature(
    existing.order.razorpayOrderId,
    razorpayPaymentId,
    secrets.keySecret
  );

  const signatureToReturn =
    parsed.data.outcome === "tampered_signature"
      ? `${validSignature[0] === "f" ? "0" : "f"}${validSignature.slice(1)}`
      : validSignature;

  return NextResponse.json(
    {
      outcome: parsed.data.outcome,
      orderId: existing.order.id,
      razorpayOrderId: existing.order.razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature: signatureToReturn,
      method: parsed.data.method,
    },
    { status: 200 }
  );
}
