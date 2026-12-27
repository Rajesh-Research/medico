import { NextResponse } from "next/server";
import {
  CoursePaymentValidationError,
  getCoursePaymentRepository,
} from "@/lib/courses/payments";
import { isLiveDbMissingRazorpayConfig } from "@/lib/payments/config";
import { verifyRazorpayPaymentSignature } from "@/lib/payments/razorpay";
import { resolveCurrentPaymentActor } from "@/lib/payments/store";
import { verifyPaymentInputSchema } from "@/lib/validators/payments";

export async function POST(request: Request) {
  if (isLiveDbMissingRazorpayConfig()) {
    return NextResponse.json(
      {
        verified: false,
        error: "PAYMENTS_NOT_CONFIGURED",
        message:
          "Live Razorpay keys are required while production Supabase is active.",
      },
      { status: 503 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      {
        verified: false,
        error: "INVALID_JSON",
        message: "Request body must be valid JSON.",
      },
      { status: 400 }
    );
  }

  const parsed = verifyPaymentInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        verified: false,
        error: "INVALID_INPUT",
        message:
          parsed.error.issues[0]?.message ??
          "Invalid course payment verification payload.",
      },
      { status: 400 }
    );
  }

  const actor = await resolveCurrentPaymentActor();
  if (!actor) {
    return NextResponse.json(
      {
        verified: false,
        error: "UNAUTHORIZED",
        message: "Authentication required to verify payment.",
      },
      { status: 401 }
    );
  }

  try {
    const repo = getCoursePaymentRepository();
    const existing = await repo.getOrderByIdForUser(
      actor.userId,
      parsed.data.orderId
    );
    if (!existing) {
      return NextResponse.json(
        {
          verified: false,
          error: "ORDER_NOT_FOUND",
          message: "Course order not found for your account.",
        },
        { status: 404 }
      );
    }

    if (existing.order.razorpayOrderId !== parsed.data.razorpayOrderId) {
      return NextResponse.json(
        {
          verified: false,
          error: "ORDER_MISMATCH",
          message: "Razorpay order ID does not match stored course order.",
        },
        { status: 400 }
      );
    }

    const signatureValid = verifyRazorpayPaymentSignature({
      razorpayOrderId: parsed.data.razorpayOrderId,
      razorpayPaymentId: parsed.data.razorpayPaymentId,
      signature: parsed.data.razorpaySignature,
    });

    if (!signatureValid) {
      await repo.recordAuditEvent({
        actorId: actor.userId,
        actorRole: "student",
        action: "course.payment.signature_mismatch",
        entityType: "course_order",
        entityId: existing.order.id,
        afterState: {
          razorpayOrderId: parsed.data.razorpayOrderId,
          razorpayPaymentId: parsed.data.razorpayPaymentId,
        },
      });
      return NextResponse.json(
        {
          verified: false,
          error: "INVALID_SIGNATURE",
          message:
            "Payment signature verification failed. Course level remains locked.",
        },
        { status: 400 }
      );
    }

    const recorded = await repo.recordVerifiedPaymentAndUnlock({
      userId: actor.userId,
      orderId: existing.order.id,
      razorpayPaymentId: parsed.data.razorpayPaymentId,
      razorpaySignature: parsed.data.razorpaySignature,
      signatureVerified: true,
      method: parsed.data.method ?? "upi",
      amountPaise: existing.order.totalAmountPaise,
      currency: existing.order.currency,
      rawPayload: parsed.data,
      source: "checkout_verify",
    });

    return NextResponse.json(
      {
        verified: true,
        alreadyProcessed: recorded.alreadyProcessed,
        order: recorded.order,
        payment: recorded.payment,
        unlockedLevel: recorded.order.levelCode,
        unlockedLevels: recorded.unlockedLevels,
        receiptUrl: `/courses/prompt-engineering/receipt/${recorded.order.id}`,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof CoursePaymentValidationError) {
      return NextResponse.json(
        { verified: false, error: error.code, message: error.message },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error
        ? error.message
        : "Course payment verification error.";
    return NextResponse.json(
      { verified: false, error: "VERIFY_FAILED", message },
      { status: 500 }
    );
  }
}
