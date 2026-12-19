import { NextResponse } from "next/server";
import { buildPriceBreakdownFromPaise } from "@/data/catalog";
import {
  GST_SUPPLIER_INFO,
  getRazorpayServerSecrets,
  isLiveDbMissingRazorpayConfig,
} from "@/lib/payments/config";
import {
  createRazorpayRemoteOrder,
  generateReceiptNumber,
} from "@/lib/payments/razorpay";
import {
  AlreadyUnlockedError,
  getPaymentRepository,
  PaymentValidationError,
  resolveCurrentPaymentActor,
} from "@/lib/payments/store";
import { createOrderInputSchema } from "@/lib/validators/payments";

export async function POST(request: Request) {
  if (isLiveDbMissingRazorpayConfig()) {
    return NextResponse.json(
      {
        error: "PAYMENTS_NOT_CONFIGURED",
        message: "Live Razorpay keys are required while production Supabase is active.",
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

  const parsed = createOrderInputSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "INVALID_INPUT",
        message: parsed.error.issues[0]?.message ?? "Invalid checkout request.",
      },
      { status: 400 }
    );
  }

  const actor = await resolveCurrentPaymentActor();
  if (!actor) {
    return NextResponse.json(
      {
        error: "UNAUTHORIZED",
        message: "Please sign in to unlock a level.",
      },
      { status: 401 }
    );
  }

  try {
    const repo = getPaymentRepository();
    const levelPrice = await repo.getActiveLevelPrice(parsed.data.levelCode);

    const alreadyUnlocked = await repo.isLevelUnlocked(
      actor.userId,
      levelPrice.levelCode
    );
    if (alreadyUnlocked) {
      return NextResponse.json(
        {
          error: "ALREADY_UNLOCKED",
          message: `Level ${levelPrice.levelCode} is already unlocked for your account.`,
        },
        { status: 409 }
      );
    }

    const receiptNumber = generateReceiptNumber(levelPrice.levelCode);
    const buyerName = parsed.data.billingName || actor.fullName;
    const buyerState = parsed.data.billingState || actor.state || "India";
    const buyerGstin =
      parsed.data.buyerGstin && parsed.data.buyerGstin.length > 0
        ? parsed.data.buyerGstin
        : null;

    const remoteOrder = await createRazorpayRemoteOrder({
      amountPaise: levelPrice.totalAmountPaise,
      currency: "INR",
      receipt: receiptNumber,
      notes: {
        level_code: levelPrice.levelCode,
        sku: levelPrice.sku,
        user_id: actor.userId,
        buyer_email: actor.email,
      },
    });

    const order = await repo.createOrder({
      actor,
      levelPrice,
      razorpayOrderId: remoteOrder.id,
      receiptNumber,
      buyerName,
      buyerState,
      buyerGstin,
    });

    const secrets = getRazorpayServerSecrets();

    const description =
      levelPrice.levelCode === "ALL"
        ? `${levelPrice.title} (${levelPrice.roomName})`
        : `${levelPrice.levelCode}: ${levelPrice.title} (${levelPrice.roomName})`;

    return NextResponse.json(
      {
        order,
        razorpay: {
          keyId: secrets.keyId,
          orderId: remoteOrder.id,
          amountPaise: levelPrice.totalAmountPaise,
          currency: "INR",
          name: GST_SUPPLIER_INFO.productName,
          description,
          prefill: {
            name: buyerName,
            email: actor.email,
          },
          mode: remoteOrder.mode,
        },
        priceBreakdown: buildPriceBreakdownFromPaise(
          levelPrice.baseAmountPaise,
          levelPrice.gstAmountPaise,
          levelPrice.totalAmountPaise
        ),
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof AlreadyUnlockedError) {
      return NextResponse.json(
        { error: error.code, message: error.message },
        { status: 409 }
      );
    }
    if (error instanceof PaymentValidationError) {
      return NextResponse.json(
        { error: error.code, message: error.message },
        { status: 400 }
      );
    }
    const message =
      error instanceof Error ? error.message : "Failed to create Razorpay order.";
    return NextResponse.json(
      { error: "ORDER_CREATION_FAILED", message },
      { status: 500 }
    );
  }
}
