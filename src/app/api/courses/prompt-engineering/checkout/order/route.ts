import { NextResponse } from "next/server";
import { z } from "zod";
import { buildPriceBreakdownFromPaise } from "@/data/catalog";
import {
  CourseAlreadyUnlockedError,
  CoursePaymentValidationError,
  generateCourseReceiptNumber,
  getAuthoritativeCoursePrice,
  getCoursePaymentRepository,
} from "@/lib/courses/payments";
import {
  GST_SUPPLIER_INFO,
  getRazorpayServerSecrets,
  isLiveDbMissingRazorpayConfig,
} from "@/lib/payments/config";
import { createRazorpayRemoteOrder } from "@/lib/payments/razorpay";
import { resolveCurrentPaymentActor } from "@/lib/payments/store";
import { gstinRegex } from "@/lib/validators/payments";

const createCourseOrderSchema = z.object({
  levelCode: z.enum(["PE1", "PE2", "PE3", "PE4", "ALL"]),
  billingName: z.string().trim().min(2).max(120).optional(),
  billingState: z.string().trim().max(80).optional(),
  buyerGstin: z
    .string()
    .trim()
    .transform((v) => v.toUpperCase())
    .refine(
      (v) => v === "" || gstinRegex.test(v),
      "Enter a valid 15-character Indian GSTIN or leave blank."
    )
    .optional(),
});

export async function POST(request: Request) {
  if (isLiveDbMissingRazorpayConfig()) {
    return NextResponse.json(
      {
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
      { error: "INVALID_JSON", message: "Request body must be valid JSON." },
      { status: 400 }
    );
  }

  const parsed = createCourseOrderSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "INVALID_INPUT",
        message:
          parsed.error.issues[0]?.message ?? "Invalid course checkout request.",
      },
      { status: 400 }
    );
  }

  const actor = await resolveCurrentPaymentActor();
  if (!actor) {
    return NextResponse.json(
      {
        error: "UNAUTHORIZED",
        message: "Please sign in to unlock this course level.",
      },
      { status: 401 }
    );
  }

  try {
    const coursePrice = getAuthoritativeCoursePrice(parsed.data.levelCode);
    const repo = getCoursePaymentRepository();
    const alreadyUnlocked = await repo.isLevelUnlocked(
      actor.userId,
      coursePrice.levelCode
    );
    if (alreadyUnlocked) {
      return NextResponse.json(
        {
          error: "ALREADY_UNLOCKED",
          message: `${coursePrice.title} is already unlocked for your account.`,
        },
        { status: 409 }
      );
    }

    const receiptNumber = generateCourseReceiptNumber(coursePrice.levelCode);
    const buyerName = parsed.data.billingName || actor.fullName;
    const buyerState = parsed.data.billingState || actor.state || "India";
    const buyerGstin =
      parsed.data.buyerGstin && parsed.data.buyerGstin.length > 0
        ? parsed.data.buyerGstin
        : null;

    const remoteOrder = await createRazorpayRemoteOrder({
      amountPaise: coursePrice.totalAmountPaise,
      currency: "INR",
      receipt: receiptNumber,
      notes: {
        product: "prompt-engineering",
        level_code: coursePrice.levelCode,
        sku: coursePrice.sku,
        user_id: actor.userId,
        buyer_email: actor.email,
      },
    });

    const order = await repo.createOrder({
      actor,
      coursePrice,
      razorpayOrderId: remoteOrder.id,
      receiptNumber,
      buyerName,
      buyerState,
      buyerGstin,
    });

    const secrets = getRazorpayServerSecrets();

    return NextResponse.json(
      {
        order,
        razorpay: {
          keyId: secrets.keyId,
          orderId: remoteOrder.id,
          amountPaise: coursePrice.totalAmountPaise,
          currency: "INR",
          name: "AVEERANEX Prompt Engineering for Medicos",
          description: `${coursePrice.title} (One-time unlock, incl. 18% GST)`,
          prefill: {
            name: buyerName,
            email: actor.email,
          },
          mode: remoteOrder.mode,
        },
        supplier: GST_SUPPLIER_INFO,
        priceBreakdown: buildPriceBreakdownFromPaise(
          coursePrice.baseAmountPaise,
          coursePrice.gstAmountPaise,
          coursePrice.totalAmountPaise
        ),
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof CourseAlreadyUnlockedError) {
      return NextResponse.json(
        { error: error.code, message: error.message },
        { status: 409 }
      );
    }
    if (error instanceof CoursePaymentValidationError) {
      return NextResponse.json(
        { error: error.code, message: error.message },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error
        ? error.message
        : "Failed to create Razorpay course order.";
    return NextResponse.json(
      { error: "ORDER_CREATION_FAILED", message },
      { status: 500 }
    );
  }
}
