import crypto from "node:crypto";
import { FULL_PACKAGE_CATALOG, LEVELS_CATALOG } from "@/data/catalog";
import type { LevelRoomId } from "@/data/hospital-layout";
import { getRazorpayServerSecrets } from "@/lib/payments/config";
import type { ActiveLevelPrice, CheckoutLevelCode } from "@/lib/payments/types";

export function getAuthoritativeLevelPrice(
  levelCode: LevelRoomId
): ActiveLevelPrice {
  const item = LEVELS_CATALOG.find((lvl) => lvl.code === levelCode);
  if (!item) {
    throw new Error(`Unsupported level code: ${levelCode}`);
  }

  return {
    levelPriceId: `price_${item.code.toLowerCase()}`,
    levelId: `level_${item.code.toLowerCase()}`,
    levelCode: item.code,
    levelNumber: item.levelNumber,
    title: item.title,
    roomName: item.roomName,
    sku: `DWC_LEVEL_${item.levelNumber}`,
    currency: "INR",
    baseAmountPaise: item.price.basePaise,
    gstRateBps: 1800,
    gstAmountPaise: item.price.gstPaise,
    totalAmountPaise: item.price.totalPaise,
    isBundle: false,
    unlockLevelCodes: [item.code],
  };
}

export function getAuthoritativePackagePrice(): ActiveLevelPrice {
  return {
    levelPriceId: "price_all_5_package",
    levelId: null,
    levelCode: "ALL",
    levelNumber: 0,
    title: FULL_PACKAGE_CATALOG.title,
    roomName: FULL_PACKAGE_CATALOG.roomName,
    sku: FULL_PACKAGE_CATALOG.sku,
    currency: "INR",
    baseAmountPaise: FULL_PACKAGE_CATALOG.price.basePaise,
    gstRateBps: 1800,
    gstAmountPaise: FULL_PACKAGE_CATALOG.price.gstPaise,
    totalAmountPaise: FULL_PACKAGE_CATALOG.price.totalPaise,
    isBundle: true,
    unlockLevelCodes: ["L1", "L2", "L3", "L4", "L5"],
  };
}

export function getAuthoritativeCheckoutPrice(
  selectionCode: CheckoutLevelCode
): ActiveLevelPrice {
  if (selectionCode === "ALL") {
    return getAuthoritativePackagePrice();
  }
  return getAuthoritativeLevelPrice(selectionCode);
}

export function generateReceiptNumber(levelCode: CheckoutLevelCode): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `AVNX-DWC-${y}${m}${d}-${levelCode}-${suffix}`;
}

export function computeRazorpayPaymentSignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  secret: string
): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");
}

function timingSafeHexEquals(expectedHex: string, receivedHex: string): boolean {
  const cleanExpected = expectedHex.trim().toLowerCase();
  const cleanReceived = receivedHex.trim().toLowerCase();
  if (
    !/^[0-9a-f]{64}$/.test(cleanExpected) ||
    !/^[0-9a-f]{64}$/.test(cleanReceived)
  ) {
    return false;
  }

  const expectedBuf = Buffer.from(cleanExpected, "hex");
  const receivedBuf = Buffer.from(cleanReceived, "hex");
  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export function verifyRazorpayPaymentSignature(params: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  signature: string;
  secret?: string;
}): boolean {
  const resolvedSecret = params.secret ?? getRazorpayServerSecrets().keySecret;
  const expected = computeRazorpayPaymentSignature(
    params.razorpayOrderId,
    params.razorpayPaymentId,
    resolvedSecret
  );
  return timingSafeHexEquals(expected, params.signature);
}

export function computeRazorpayWebhookSignature(
  rawBody: string,
  webhookSecret: string
): string {
  return crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody, "utf8")
    .digest("hex");
}

export function verifyRazorpayWebhookSignature(params: {
  rawBody: string;
  signature: string | null | undefined;
  webhookSecret?: string;
}): boolean {
  if (!params.signature) {
    return false;
  }
  const resolvedSecret =
    params.webhookSecret ?? getRazorpayServerSecrets().webhookSecret;
  const expected = computeRazorpayWebhookSignature(
    params.rawBody,
    resolvedSecret
  );
  return timingSafeHexEquals(expected, params.signature);
}

export interface CreateRazorpayRemoteOrderResult {
  id: string;
  amount: number;
  currency: "INR";
  receipt: string;
  status: string;
  mode: "live" | "sandbox";
}

export async function createRazorpayRemoteOrder(params: {
  amountPaise: number;
  currency?: "INR";
  receipt: string;
  notes: Record<string, string>;
  fetchImpl?: typeof fetch;
  forceLive?: boolean;
}): Promise<CreateRazorpayRemoteOrderResult> {
  const secrets = getRazorpayServerSecrets();
  const useLive = params.forceLive ?? secrets.mode === "live";

  if (!useLive) {
    return {
      id: `order_sandbox_${crypto.randomBytes(7).toString("hex")}`,
      amount: params.amountPaise,
      currency: params.currency ?? "INR",
      receipt: params.receipt,
      status: "created",
      mode: "sandbox",
    };
  }

  const credentials = Buffer.from(
    `${secrets.keyId}:${secrets.keySecret}`
  ).toString("base64");
  const fetcher = params.fetchImpl ?? fetch;

  const response = await fetcher("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: params.amountPaise,
      currency: params.currency ?? "INR",
      receipt: params.receipt,
      notes: params.notes,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new Error(
      `Razorpay order creation failed (${response.status}): ${errorBody || response.statusText}`
    );
  }

  const data = (await response.json()) as {
    id: string;
    amount: number;
    currency: "INR";
    receipt: string;
    status: string;
  };

  return {
    id: data.id,
    amount: data.amount,
    currency: data.currency,
    receipt: data.receipt,
    status: data.status,
    mode: "live",
  };
}
