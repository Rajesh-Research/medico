import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  getPromptLevelByCode,
  isPaidPromptCourseLevel,
  isPromptCourseCheckoutCode,
  PROMPT_COURSE_ALL_PACKAGE,
  PROMPT_COURSE_META,
  type PromptCourseCheckoutCode,
  type PromptCourseLevelCode,
} from "@/data/courses/prompt-engineering";
import { isSuperAdminRole } from "@/lib/admin/rbac";
import { isSuperAdminAllowedEmail } from "@/lib/admin/security";
import { GST_SUPPLIER_INFO } from "@/lib/payments/config";
import { resolveCurrentPaymentActor } from "@/lib/payments/store";
import type {
  OrderStatus,
  PaymentActor,
  PaymentStatus,
  WebhookProcessResult,
} from "@/lib/payments/types";
import type { Database, Json } from "@/lib/supabase/database.types";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";
import type { RazorpayWebhookPayload } from "@/lib/validators/payments";

export const ALL_PROMPT_COURSE_LEVEL_CODES: readonly PromptCourseLevelCode[] = [
  "PE1",
  "PE2",
  "PE3",
  "PE4",
];

export interface ActiveCoursePrice {
  courseSlug: string;
  levelCode: PromptCourseCheckoutCode;
  levelNumber: 0 | 1 | 2 | 3 | 4;
  title: string;
  shortTitle: string;
  sku: string;
  currency: "INR";
  baseAmountPaise: number;
  gstRateBps: number;
  gstAmountPaise: number;
  totalAmountPaise: number;
  isPackage: boolean;
  unlockLevelCodes: PromptCourseLevelCode[];
}

export interface CourseOrderRecord {
  id: string;
  userId: string;
  courseSlug: string;
  levelCode: PromptCourseCheckoutCode;
  levelTitle: string;
  sku: string;
  razorpayOrderId: string;
  receiptNumber: string;
  currency: "INR";
  baseAmountPaise: number;
  gstAmountPaise: number;
  totalAmountPaise: number;
  status: OrderStatus;
  notes: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface CoursePaymentRecord {
  id: string;
  orderId: string;
  userId: string;
  razorpayPaymentId: string;
  razorpaySignature: string | null;
  signatureVerified: boolean;
  webhookEventId: string | null;
  method: string | null;
  amountPaise: number;
  currency: "INR";
  status: PaymentStatus;
  capturedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CourseUnlockRecord {
  id: string;
  userId: string;
  courseSlug: string;
  levelCode: PromptCourseLevelCode;
  unlockSource: "free" | "payment" | "admin_grant" | "scholarship";
  orderId: string | null;
  unlockedAt: string;
  revokedAt: string | null;
}

export interface CourseOrderWithPayment {
  order: CourseOrderRecord;
  payment: CoursePaymentRecord | null;
  unlock: CourseUnlockRecord | null;
  unlocks: CourseUnlockRecord[];
  buyerName: string;
  buyerEmail: string;
  buyerInstitution: string;
  buyerState: string;
  buyerGstin: string | null;
}

export class CourseAlreadyUnlockedError extends Error {
  readonly code = "ALREADY_UNLOCKED";
  constructor(levelCode: PromptCourseCheckoutCode) {
    super(
      levelCode === "ALL"
        ? "All 4 Prompt Engineering for Medicos levels are already unlocked for your account."
        : `Course level ${levelCode} is already unlocked for your account.`
    );
    this.name = "CourseAlreadyUnlockedError";
  }
}

export class CoursePaymentValidationError extends Error {
  readonly code = "COURSE_PAYMENT_VALIDATION_ERROR";
  constructor(message: string) {
    super(message);
    this.name = "CoursePaymentValidationError";
  }
}

export function getAuthoritativeCoursePrice(
  levelCode: string
): ActiveCoursePrice {
  const normalized = levelCode.trim().toUpperCase();
  if (!isPromptCourseCheckoutCode(normalized)) {
    throw new CoursePaymentValidationError(
      `Unsupported course level code: ${levelCode}. Expected PE1, PE2, PE3, PE4, or ALL.`
    );
  }
  if (normalized === "ALL") {
    return {
      courseSlug: PROMPT_COURSE_META.slug,
      levelCode: "ALL",
      levelNumber: 0,
      title: PROMPT_COURSE_ALL_PACKAGE.checkoutTitle,
      shortTitle: PROMPT_COURSE_ALL_PACKAGE.shortTitle,
      sku: PROMPT_COURSE_ALL_PACKAGE.sku,
      currency: "INR",
      baseAmountPaise: PROMPT_COURSE_ALL_PACKAGE.price.basePaise,
      gstRateBps: 1800,
      gstAmountPaise: PROMPT_COURSE_ALL_PACKAGE.price.gstPaise,
      totalAmountPaise: PROMPT_COURSE_ALL_PACKAGE.price.totalPaise,
      isPackage: true,
      unlockLevelCodes: [...ALL_PROMPT_COURSE_LEVEL_CODES],
    };
  }
  if (!isPaidPromptCourseLevel(normalized)) {
    throw new CoursePaymentValidationError(
      `Unsupported course level code: ${levelCode}. Expected PE1, PE2, PE3, PE4, or ALL.`
    );
  }
  const lvl = getPromptLevelByCode(normalized);
  if (!lvl || !lvl.price) {
    throw new CoursePaymentValidationError(
      `Missing pricing configuration for course level ${normalized}.`
    );
  }

  return {
    courseSlug: PROMPT_COURSE_META.slug,
    levelCode: normalized,
    levelNumber: lvl.levelNumber,
    title: lvl.checkoutTitle,
    shortTitle: lvl.shortTitle,
    sku: lvl.sku,
    currency: "INR",
    baseAmountPaise: lvl.price.basePaise,
    gstRateBps: 1800,
    gstAmountPaise: lvl.price.gstPaise,
    totalAmountPaise: lvl.price.totalPaise,
    isPackage: false,
    unlockLevelCodes: [normalized],
  };
}

export function generateCourseReceiptNumber(
  levelCode: PromptCourseCheckoutCode
): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `AVNX-PE-${y}${m}${d}-${levelCode}-${suffix}`;
}

export interface CreateCourseOrderParams {
  actor: PaymentActor;
  coursePrice: ActiveCoursePrice;
  razorpayOrderId: string;
  receiptNumber: string;
  buyerName: string;
  buyerState: string;
  buyerGstin: string | null;
}

export interface RecordVerifiedCoursePaymentParams {
  userId: string;
  orderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string | null;
  signatureVerified: boolean;
  webhookEventId?: string | null;
  method?: string | null;
  amountPaise: number;
  currency: string;
  rawPayload?: Record<string, unknown>;
  source: "checkout_verify" | "webhook";
}

export interface RecordFailedCoursePaymentParams {
  userId: string;
  orderId: string;
  razorpayPaymentId: string;
  method?: string | null;
  amountPaise: number;
  currency: string;
  webhookEventId?: string | null;
  rawPayload?: Record<string, unknown>;
}

export interface CoursePaymentRepository {
  getUnlockedLevelCodes(
    userId: string | null | undefined
  ): Promise<PromptCourseLevelCode[]>;
  isLevelUnlocked(
    userId: string | null | undefined,
    levelCode: PromptCourseCheckoutCode
  ): Promise<boolean>;
  createOrder(params: CreateCourseOrderParams): Promise<CourseOrderRecord>;
  getOrderByIdForUser(
    userId: string,
    orderId: string
  ): Promise<CourseOrderWithPayment | null>;
  listOrdersForUser(userId: string): Promise<CourseOrderWithPayment[]>;
  recordVerifiedPaymentAndUnlock(
    params: RecordVerifiedCoursePaymentParams
  ): Promise<{
    alreadyProcessed: boolean;
    order: CourseOrderRecord;
    payment: CoursePaymentRecord;
    unlock: CourseUnlockRecord;
    unlocks: CourseUnlockRecord[];
    unlockedLevels: PromptCourseLevelCode[];
  }>;
  recordFailedPayment(params: RecordFailedCoursePaymentParams): Promise<{
    order: CourseOrderRecord;
    payment: CoursePaymentRecord;
  }>;
  processWebhookEvent(params: {
    eventId: string;
    eventType: string;
    payload: RazorpayWebhookPayload;
  }): Promise<WebhookProcessResult>;
  recordAuditEvent(params: {
    actorId: string | null;
    actorRole: string;
    action: string;
    entityType: string;
    entityId: string;
    afterState?: Record<string, unknown> | null;
  }): Promise<void>;
}

interface SandboxCourseDbState {
  orders: Map<string, CourseOrderRecord>;
  payments: Map<string, CoursePaymentRecord>;
  unlocks: Map<string, CourseUnlockRecord>;
  processedWebhookEvents: Set<string>;
  auditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    entityId: string;
    afterState?: Record<string, unknown> | null;
    createdAt: string;
  }>;
}

declare global {
  var __aveeranexSandboxCoursePayments: SandboxCourseDbState | undefined;
}

function getSandboxCourseState(): SandboxCourseDbState {
  if (!globalThis.__aveeranexSandboxCoursePayments) {
    globalThis.__aveeranexSandboxCoursePayments = {
      orders: new Map(),
      payments: new Map(),
      unlocks: new Map(),
      processedWebhookEvents: new Set(),
      auditLogs: [],
    };
  }
  return globalThis.__aveeranexSandboxCoursePayments;
}

export function resetSandboxCoursePaymentStore(): void {
  const state = getSandboxCourseState();
  state.orders.clear();
  state.payments.clear();
  state.unlocks.clear();
  state.processedWebhookEvents.clear();
  state.auditLogs.length = 0;
}

export function getSandboxCourseSnapshotForAdmin(): {
  orders: CourseOrderRecord[];
  payments: CoursePaymentRecord[];
  unlocks: CourseUnlockRecord[];
  auditLogs: Array<{
    id: string;
    action: string;
    entityType: string;
    entityId: string;
    afterState?: Record<string, unknown> | null;
    createdAt: string;
  }>;
} {
  const state = getSandboxCourseState();
  return {
    orders: Array.from(state.orders.values()),
    payments: Array.from(state.payments.values()),
    unlocks: Array.from(state.unlocks.values()),
    auditLogs: [...state.auditLogs],
  };
}

export function adminSetSandboxCourseUnlock(params: {
  targetUserId: string;
  courseSlug: string;
  levelCode: PromptCourseLevelCode;
  action: "grant" | "revoke";
  preserveActivePayment?: boolean;
}): boolean {
  const state = getSandboxCourseState();
  const key = `${params.targetUserId}:${params.levelCode}`;
  const existing = state.unlocks.get(key);
  const now = new Date().toISOString();

  if (params.action === "grant") {
    if (
      params.preserveActivePayment &&
      existing &&
      existing.revokedAt === null &&
      existing.unlockSource === "payment"
    ) {
      return false;
    }
    state.unlocks.set(key, {
      id: existing?.id ?? crypto.randomUUID(),
      userId: params.targetUserId,
      courseSlug: params.courseSlug,
      levelCode: params.levelCode,
      unlockSource: "admin_grant",
      orderId: null,
      unlockedAt: now,
      revokedAt: null,
    });
    return true;
  }

  if (!existing || existing.revokedAt !== null) {
    return false;
  }

  state.unlocks.set(key, {
    ...existing,
    revokedAt: now,
  });
  return true;
}

export function adminProcessSandboxCourseRefund(params: {
  orderId: string;
  reason: string;
}): { order: CourseOrderRecord } {
  const state = getSandboxCourseState();
  const order = state.orders.get(params.orderId);
  if (!order) {
    throw new CoursePaymentValidationError("Course order not found.");
  }
  if (order.status !== "paid") {
    throw new CoursePaymentValidationError(
      "Only paid course orders can be refunded."
    );
  }

  const now = new Date().toISOString();
  for (const pay of state.payments.values()) {
    if (pay.orderId === order.id) {
      state.payments.set(pay.id, {
        ...pay,
        status: "refunded",
        updatedAt: now,
      });
    }
  }

  const updatedOrder: CourseOrderRecord = {
    ...order,
    status: "refunded",
    updatedAt: now,
  };
  state.orders.set(order.id, updatedOrder);

  if (order.levelCode === "ALL") {
    for (const [k, unlock] of state.unlocks.entries()) {
      if (
        unlock.userId === order.userId &&
        unlock.orderId === order.id &&
        unlock.revokedAt === null
      ) {
        state.unlocks.set(k, { ...unlock, revokedAt: now });
      }
    }
  } else {
    const key = `${order.userId}:${order.levelCode}`;
    const unlock = state.unlocks.get(key);
    if (unlock && unlock.revokedAt === null) {
      state.unlocks.set(key, { ...unlock, revokedAt: now });
    }
  }

  state.auditLogs.push({
    id: crypto.randomUUID(),
    action: "course.refund.processed",
    entityType: "course_order",
    entityId: order.id,
    afterState: {
      levelCode: order.levelCode,
      totalAmountPaise: order.totalAmountPaise,
      reason: params.reason,
    },
    createdAt: now,
  });

  return { order: updatedOrder };
}

function toStringRecord(input: unknown): Record<string, string> {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return {};
  }
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (v !== null && v !== undefined) {
      out[k] = String(v);
    }
  }
  return out;
}

function buildOrderWithPayment(
  order: CourseOrderRecord,
  payments: Iterable<CoursePaymentRecord>,
  unlocks: Iterable<CourseUnlockRecord>
): CourseOrderWithPayment {
  let matchedPayment: CoursePaymentRecord | null = null;
  for (const p of payments) {
    if (p.orderId === order.id) {
      if (
        !matchedPayment ||
        p.status === "captured" ||
        p.status === "refunded" ||
        p.createdAt > matchedPayment.createdAt
      ) {
        matchedPayment = p;
      }
    }
  }

  const matchedUnlocks: CourseUnlockRecord[] = [];
  if (order.levelCode === "ALL") {
    for (const u of unlocks) {
      if (u.userId === order.userId && u.orderId === order.id) {
        matchedUnlocks.push(u);
      }
    }
    if (matchedUnlocks.length === 0) {
      for (const u of unlocks) {
        if (u.userId === order.userId && u.revokedAt === null) {
          matchedUnlocks.push(u);
        }
      }
    }
  } else {
    for (const u of unlocks) {
      if (u.userId === order.userId && u.levelCode === order.levelCode) {
        matchedUnlocks.push(u);
        break;
      }
    }
  }

  return {
    order,
    payment: matchedPayment,
    unlock: matchedUnlocks[0] ?? null,
    unlocks: matchedUnlocks,
    buyerName: order.notes.buyer_name ?? "Medical Learner",
    buyerEmail: order.notes.buyer_email ?? "",
    buyerInstitution: order.notes.buyer_institution ?? "",
    buyerState: order.notes.buyer_state ?? "India",
    buyerGstin:
      order.notes.buyer_gstin && order.notes.buyer_gstin.length > 0
        ? order.notes.buyer_gstin
        : null,
  };
}

class SandboxCoursePaymentRepository implements CoursePaymentRepository {
  async getUnlockedLevelCodes(
    userId: string | null | undefined
  ): Promise<PromptCourseLevelCode[]> {
    const unlocked = new Set<PromptCourseLevelCode>();
    if (!userId) {
      return [];
    }
    const state = getSandboxCourseState();
    for (const u of state.unlocks.values()) {
      if (u.userId === userId && u.revokedAt === null) {
        unlocked.add(u.levelCode);
      }
    }
    return ALL_PROMPT_COURSE_LEVEL_CODES.filter((c) => unlocked.has(c));
  }

  async isLevelUnlocked(
    userId: string | null | undefined,
    levelCode: PromptCourseCheckoutCode
  ): Promise<boolean> {
    const codes = await this.getUnlockedLevelCodes(userId);
    if (levelCode === "ALL") {
      return ALL_PROMPT_COURSE_LEVEL_CODES.every((c) => codes.includes(c));
    }
    return codes.includes(levelCode);
  }

  async createOrder(
    params: CreateCourseOrderParams
  ): Promise<CourseOrderRecord> {
    const already = await this.isLevelUnlocked(
      params.actor.userId,
      params.coursePrice.levelCode
    );
    if (already) {
      throw new CourseAlreadyUnlockedError(params.coursePrice.levelCode);
    }

    const now = new Date().toISOString();
    const order: CourseOrderRecord = {
      id: crypto.randomUUID(),
      userId: params.actor.userId,
      courseSlug: params.coursePrice.courseSlug,
      levelCode: params.coursePrice.levelCode,
      levelTitle: params.coursePrice.title,
      sku: params.coursePrice.sku,
      razorpayOrderId: params.razorpayOrderId,
      receiptNumber: params.receiptNumber,
      currency: "INR",
      baseAmountPaise: params.coursePrice.baseAmountPaise,
      gstAmountPaise: params.coursePrice.gstAmountPaise,
      totalAmountPaise: params.coursePrice.totalAmountPaise,
      status: "created",
      notes: {
        product: PROMPT_COURSE_META.slug,
        level_code: params.coursePrice.levelCode,
        level_title: params.coursePrice.title,
        sku: params.coursePrice.sku,
        buyer_name: params.buyerName,
        buyer_email: params.actor.email,
        buyer_institution: params.actor.institutionName,
        buyer_state: params.buyerState,
        buyer_gstin: params.buyerGstin ?? "",
        sac_code: GST_SUPPLIER_INFO.sacCode,
        gst_rate_percent: String(GST_SUPPLIER_INFO.gstRatePercent),
      },
      createdAt: now,
      updatedAt: now,
    };

    getSandboxCourseState().orders.set(order.id, order);
    return order;
  }

  async getOrderByIdForUser(
    userId: string,
    orderId: string
  ): Promise<CourseOrderWithPayment | null> {
    const state = getSandboxCourseState();
    const order = state.orders.get(orderId);
    if (!order || order.userId !== userId) {
      return null;
    }
    return buildOrderWithPayment(
      order,
      state.payments.values(),
      state.unlocks.values()
    );
  }

  async listOrdersForUser(userId: string): Promise<CourseOrderWithPayment[]> {
    const state = getSandboxCourseState();
    const items = Array.from(state.orders.values())
      .filter((o) => o.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return items.map((order) =>
      buildOrderWithPayment(
        order,
        state.payments.values(),
        state.unlocks.values()
      )
    );
  }

  async recordVerifiedPaymentAndUnlock(
    params: RecordVerifiedCoursePaymentParams
  ) {
    const state = getSandboxCourseState();
    const order = state.orders.get(params.orderId);
    if (!order || order.userId !== params.userId) {
      throw new CoursePaymentValidationError("Course order not found.");
    }
    if (params.currency.toUpperCase() !== "INR") {
      throw new CoursePaymentValidationError(
        `Unsupported payment currency: ${params.currency}`
      );
    }
    if (params.amountPaise !== order.totalAmountPaise) {
      throw new CoursePaymentValidationError(
        `Course payment amount mismatch: expected ${order.totalAmountPaise}, got ${params.amountPaise}.`
      );
    }

    const targetLevelCodes: PromptCourseLevelCode[] =
      order.levelCode === "ALL"
        ? [...ALL_PROMPT_COURSE_LEVEL_CODES]
        : [order.levelCode];
    const existingPay = Array.from(state.payments.values()).find(
      (p) => p.razorpayPaymentId === params.razorpayPaymentId
    );
    const allAlreadyUnlocked = targetLevelCodes.every((code) => {
      const u = state.unlocks.get(`${order.userId}:${code}`);
      return Boolean(u && u.revokedAt === null);
    });

    if (
      order.status === "paid" &&
      existingPay?.status === "captured" &&
      allAlreadyUnlocked
    ) {
      const existingUnlocks = targetLevelCodes
        .map((code) => state.unlocks.get(`${order.userId}:${code}`))
        .filter((u): u is CourseUnlockRecord => Boolean(u));
      return {
        alreadyProcessed: true,
        order,
        payment: existingPay,
        unlock: existingUnlocks[0],
        unlocks: existingUnlocks,
        unlockedLevels: targetLevelCodes,
      };
    }

    const now = new Date().toISOString();
    const payment: CoursePaymentRecord = existingPay
      ? {
          ...existingPay,
          razorpaySignature: params.razorpaySignature,
          signatureVerified: params.signatureVerified,
          webhookEventId:
            params.webhookEventId ?? existingPay.webhookEventId ?? null,
          method: params.method ?? existingPay.method ?? "upi",
          status: "captured",
          capturedAt: existingPay.capturedAt ?? now,
          updatedAt: now,
        }
      : {
          id: crypto.randomUUID(),
          orderId: order.id,
          userId: order.userId,
          razorpayPaymentId: params.razorpayPaymentId,
          razorpaySignature: params.razorpaySignature,
          signatureVerified: params.signatureVerified,
          webhookEventId: params.webhookEventId ?? null,
          method: params.method ?? "upi",
          amountPaise: params.amountPaise,
          currency: "INR",
          status: "captured",
          capturedAt: now,
          createdAt: now,
          updatedAt: now,
        };

    state.payments.set(payment.id, payment);

    const updatedOrder: CourseOrderRecord = {
      ...order,
      status: "paid",
      updatedAt: now,
    };
    state.orders.set(order.id, updatedOrder);

    const savedUnlocks: CourseUnlockRecord[] = [];
    for (const code of targetLevelCodes) {
      const key = `${order.userId}:${code}`;
      const existingUnlock = state.unlocks.get(key);
      if (
        order.levelCode === "ALL" &&
        existingUnlock &&
        existingUnlock.revokedAt === null &&
        existingUnlock.unlockSource === "payment"
      ) {
        savedUnlocks.push(existingUnlock);
        continue;
      }
      const unlock: CourseUnlockRecord = {
        id: existingUnlock?.id ?? crypto.randomUUID(),
        userId: order.userId,
        courseSlug: order.courseSlug,
        levelCode: code,
        unlockSource: "payment",
        orderId: order.id,
        unlockedAt: now,
        revokedAt: null,
      };
      state.unlocks.set(key, unlock);
      savedUnlocks.push(unlock);
    }

    await this.recordAuditEvent({
      actorId: order.userId,
      actorRole: "student",
      action:
        params.source === "webhook"
          ? "course.payment.captured.webhook"
          : "course.payment.verified",
      entityType: "course_order",
      entityId: order.id,
      afterState: {
        levelCode: order.levelCode,
        unlockedLevels: targetLevelCodes,
        razorpayOrderId: order.razorpayOrderId,
        razorpayPaymentId: params.razorpayPaymentId,
        totalAmountPaise: order.totalAmountPaise,
      },
    });

    return {
      alreadyProcessed: false,
      order: updatedOrder,
      payment,
      unlock: savedUnlocks[0],
      unlocks: savedUnlocks,
      unlockedLevels: targetLevelCodes,
    };
  }

  async recordFailedPayment(params: RecordFailedCoursePaymentParams) {
    const state = getSandboxCourseState();
    const order = state.orders.get(params.orderId);
    if (!order || order.userId !== params.userId) {
      throw new CoursePaymentValidationError("Course order not found.");
    }
    const now = new Date().toISOString();
    const payment: CoursePaymentRecord = {
      id: crypto.randomUUID(),
      orderId: order.id,
      userId: order.userId,
      razorpayPaymentId: params.razorpayPaymentId,
      razorpaySignature: null,
      signatureVerified: false,
      webhookEventId: params.webhookEventId ?? null,
      method: params.method ?? "upi",
      amountPaise: params.amountPaise,
      currency: "INR",
      status: "failed",
      capturedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    state.payments.set(payment.id, payment);
    const updatedOrder: CourseOrderRecord =
      order.status === "paid" || order.status === "refunded"
        ? order
        : { ...order, status: "failed", updatedAt: now };
    state.orders.set(order.id, updatedOrder);
    return { order: updatedOrder, payment };
  }

  async processWebhookEvent(params: {
    eventId: string;
    eventType: string;
    payload: RazorpayWebhookPayload;
  }): Promise<WebhookProcessResult> {
    const state = getSandboxCourseState();
    if (state.processedWebhookEvents.has(params.eventId)) {
      return {
        received: true,
        event: params.eventType,
        eventId: params.eventId,
        idempotentReplay: true,
        status: "duplicate_ignored",
      };
    }

    if (
      params.eventType === "payment.captured" ||
      params.eventType === "order.paid"
    ) {
      const entity = params.payload.payload.payment?.entity;
      if (!entity) {
        return {
          received: true,
          event: params.eventType,
          eventId: params.eventId,
          idempotentReplay: false,
          status: "ignored_event",
        };
      }
      const order = Array.from(state.orders.values()).find(
        (o) => o.razorpayOrderId === entity.order_id
      );
      if (!order) {
        return {
          received: true,
          event: params.eventType,
          eventId: params.eventId,
          idempotentReplay: false,
          status: "order_not_found",
        };
      }

      const res = await this.recordVerifiedPaymentAndUnlock({
        userId: order.userId,
        orderId: order.id,
        razorpayPaymentId: entity.id,
        razorpaySignature: null,
        signatureVerified: true,
        webhookEventId: params.eventId,
        method: entity.method ?? "upi",
        amountPaise: entity.amount,
        currency: entity.currency,
        rawPayload: params.payload as unknown as Record<string, unknown>,
        source: "webhook",
      });
      state.processedWebhookEvents.add(params.eventId);

      return {
        received: true,
        event: params.eventType,
        eventId: params.eventId,
        idempotentReplay: false,
        status: res.alreadyProcessed ? "already_captured" : "unlocked",
        orderId: order.id,
      };
    }

    if (params.eventType === "payment.failed") {
      const entity = params.payload.payload.payment?.entity;
      if (entity) {
        const order = Array.from(state.orders.values()).find(
          (o) => o.razorpayOrderId === entity.order_id
        );
        if (order) {
          await this.recordFailedPayment({
            userId: order.userId,
            orderId: order.id,
            razorpayPaymentId: entity.id,
            method: entity.method ?? "upi",
            amountPaise: entity.amount,
            currency: entity.currency,
            webhookEventId: params.eventId,
            rawPayload: params.payload as unknown as Record<string, unknown>,
          });
          state.processedWebhookEvents.add(params.eventId);
          return {
            received: true,
            event: params.eventType,
            eventId: params.eventId,
            idempotentReplay: false,
            status: "payment_failed",
            orderId: order.id,
          };
        }
      }
    }

    if (params.eventType === "refund.processed") {
      const refundEntity = params.payload.payload.refund?.entity;
      if (refundEntity) {
        const payment = Array.from(state.payments.values()).find(
          (p) => p.razorpayPaymentId === refundEntity.payment_id
        );
        if (payment) {
          const now = new Date().toISOString();
          state.payments.set(payment.id, {
            ...payment,
            status: "refunded",
            webhookEventId: params.eventId,
            updatedAt: now,
          });
          const order = state.orders.get(payment.orderId);
          if (order) {
            state.orders.set(order.id, {
              ...order,
              status: "refunded",
              updatedAt: now,
            });
            if (order.levelCode === "ALL") {
              for (const [k, unlock] of state.unlocks.entries()) {
                if (
                  unlock.userId === order.userId &&
                  unlock.orderId === order.id &&
                  unlock.revokedAt === null
                ) {
                  state.unlocks.set(k, { ...unlock, revokedAt: now });
                }
              }
            } else {
              const key = `${order.userId}:${order.levelCode}`;
              const unlock = state.unlocks.get(key);
              if (unlock) {
                state.unlocks.set(key, { ...unlock, revokedAt: now });
              }
            }
          }
          state.processedWebhookEvents.add(params.eventId);
          return {
            received: true,
            event: params.eventType,
            eventId: params.eventId,
            idempotentReplay: false,
            status: "refunded_and_revoked",
            orderId: payment.orderId,
          };
        }
      }
    }

    return {
      received: true,
      event: params.eventType,
      eventId: params.eventId,
      idempotentReplay: false,
      status: "ignored_event",
    };
  }

  async recordAuditEvent(params: {
    actorId: string | null;
    actorRole: string;
    action: string;
    entityType: string;
    entityId: string;
    afterState?: Record<string, unknown> | null;
  }): Promise<void> {
    getSandboxCourseState().auditLogs.push({
      id: crypto.randomUUID(),
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      afterState: params.afterState ?? null,
      createdAt: new Date().toISOString(),
    });
  }
}

function getServiceRoleClient(): SupabaseClient<Database> | null {
  const env = getSupabaseEnv();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!env || !serviceRoleKey) {
    return null;
  }
  return createClient<Database>(env.url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function mapSupabaseCourseOrder(
  row: Database["public"]["Tables"]["course_orders"]["Row"]
): CourseOrderRecord {
  const notes = toStringRecord(row.notes);
  const lvl =
    row.level_code === "ALL" ? undefined : getPromptLevelByCode(row.level_code);
  return {
    id: row.id,
    userId: row.user_id,
    courseSlug: row.course_slug,
    levelCode: row.level_code,
    levelTitle:
      notes.level_title ??
      (row.level_code === "ALL"
        ? PROMPT_COURSE_ALL_PACKAGE.checkoutTitle
        : lvl?.title ?? row.level_code),
    sku: row.sku,
    razorpayOrderId: row.razorpay_order_id,
    receiptNumber: row.receipt_number,
    currency: "INR",
    baseAmountPaise: row.base_amount_paise,
    gstAmountPaise: row.gst_amount_paise,
    totalAmountPaise: row.total_amount_paise,
    status: row.status,
    notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSupabaseCoursePayment(
  row: Database["public"]["Tables"]["course_payments"]["Row"]
): CoursePaymentRecord {
  return {
    id: row.id,
    orderId: row.order_id,
    userId: row.user_id,
    razorpayPaymentId: row.razorpay_payment_id,
    razorpaySignature: row.razorpay_signature,
    signatureVerified: row.signature_verified,
    webhookEventId: row.webhook_event_id,
    method: row.method,
    amountPaise: row.amount_paise,
    currency: "INR",
    status: row.status,
    capturedAt: row.captured_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

class SupabaseCoursePaymentRepository implements CoursePaymentRepository {
  constructor(private readonly admin: SupabaseClient<Database>) {}

  async getUnlockedLevelCodes(
    userId: string | null | undefined
  ): Promise<PromptCourseLevelCode[]> {
    const unlocked = new Set<PromptCourseLevelCode>();
    if (!userId) {
      return [];
    }

    const { data: profileRow } = await this.admin
      .from("profiles")
      .select("role_id, email")
      .eq("id", userId)
      .maybeSingle();

    if (isSuperAdminAllowedEmail(profileRow?.email ?? "")) {
      return [...ALL_PROMPT_COURSE_LEVEL_CODES];
    }

    if (profileRow?.role_id) {
      const { data: roleRow } = await this.admin
        .from("roles")
        .select("slug")
        .eq("id", profileRow.role_id)
        .maybeSingle();
      if (roleRow?.slug && isSuperAdminRole(roleRow.slug)) {
        return [...ALL_PROMPT_COURSE_LEVEL_CODES];
      }
    }

    const { data: rows } = await this.admin
      .from("course_unlocks")
      .select("level_code")
      .eq("user_id", userId)
      .eq("course_slug", PROMPT_COURSE_META.slug)
      .is("revoked_at", null);

    for (const r of rows ?? []) {
      unlocked.add(r.level_code);
    }

    return ALL_PROMPT_COURSE_LEVEL_CODES.filter((c) => unlocked.has(c));
  }

  async isLevelUnlocked(
    userId: string | null | undefined,
    levelCode: PromptCourseCheckoutCode
  ): Promise<boolean> {
    const codes = await this.getUnlockedLevelCodes(userId);
    if (levelCode === "ALL") {
      return ALL_PROMPT_COURSE_LEVEL_CODES.every((c) => codes.includes(c));
    }
    return codes.includes(levelCode);
  }

  async createOrder(
    params: CreateCourseOrderParams
  ): Promise<CourseOrderRecord> {
    const already = await this.isLevelUnlocked(
      params.actor.userId,
      params.coursePrice.levelCode
    );
    if (already) {
      throw new CourseAlreadyUnlockedError(params.coursePrice.levelCode);
    }

    const notes: Record<string, string> = {
      product: PROMPT_COURSE_META.slug,
      level_code: params.coursePrice.levelCode,
      level_title: params.coursePrice.title,
      sku: params.coursePrice.sku,
      buyer_name: params.buyerName,
      buyer_email: params.actor.email,
      buyer_institution: params.actor.institutionName,
      buyer_state: params.buyerState,
      buyer_gstin: params.buyerGstin ?? "",
      sac_code: GST_SUPPLIER_INFO.sacCode,
      gst_rate_percent: String(GST_SUPPLIER_INFO.gstRatePercent),
    };

    const { data, error } = await this.admin
      .from("course_orders")
      .insert({
        user_id: params.actor.userId,
        course_slug: params.coursePrice.courseSlug,
        level_code: params.coursePrice.levelCode,
        sku: params.coursePrice.sku,
        razorpay_order_id: params.razorpayOrderId,
        receipt_number: params.receiptNumber,
        currency: "INR",
        base_amount_paise: params.coursePrice.baseAmountPaise,
        gst_amount_paise: params.coursePrice.gstAmountPaise,
        total_amount_paise: params.coursePrice.totalAmountPaise,
        status: "created",
        notes: notes as unknown as Json,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(
        `Failed to persist course order: ${error?.message ?? "unknown"}`
      );
    }
    return mapSupabaseCourseOrder(data);
  }

  async getOrderByIdForUser(
    userId: string,
    orderId: string
  ): Promise<CourseOrderWithPayment | null> {
    const { data: orderRow } = await this.admin
      .from("course_orders")
      .select("*")
      .eq("id", orderId)
      .eq("user_id", userId)
      .maybeSingle();

    if (!orderRow) return null;

    const [{ data: payRows }, { data: unlockRows }] = await Promise.all([
      this.admin
        .from("course_payments")
        .select("*")
        .eq("order_id", orderRow.id)
        .order("created_at", { ascending: false }),
      orderRow.level_code === "ALL"
        ? this.admin
            .from("course_unlocks")
            .select("*")
            .eq("user_id", userId)
            .eq("course_slug", orderRow.course_slug)
        : this.admin
            .from("course_unlocks")
            .select("*")
            .eq("user_id", userId)
            .eq("course_slug", orderRow.course_slug)
            .eq("level_code", orderRow.level_code),
    ]);

    const order = mapSupabaseCourseOrder(orderRow);
    const payment =
      payRows && payRows.length > 0
        ? mapSupabaseCoursePayment(payRows[0])
        : null;
    const allOrderUnlocks: CourseUnlockRecord[] = (unlockRows ?? []).map(
      (u) => ({
        id: u.id,
        userId: u.user_id,
        courseSlug: u.course_slug,
        levelCode: u.level_code,
        unlockSource: u.unlock_source,
        orderId: u.order_id,
        unlockedAt: u.unlocked_at,
        revokedAt: u.revoked_at,
      })
    );
    const matchedUnlocks =
      orderRow.level_code === "ALL"
        ? (() => {
            const byOrder = allOrderUnlocks.filter(
              (u) => u.orderId === orderRow.id
            );
            return byOrder.length > 0
              ? byOrder
              : allOrderUnlocks.filter((u) => u.revokedAt === null);
          })()
        : allOrderUnlocks;

    return {
      order,
      payment,
      unlock: matchedUnlocks[0] ?? null,
      unlocks: matchedUnlocks,
      buyerName: order.notes.buyer_name ?? "Medical Learner",
      buyerEmail: order.notes.buyer_email ?? "",
      buyerInstitution: order.notes.buyer_institution ?? "",
      buyerState: order.notes.buyer_state ?? "India",
      buyerGstin:
        order.notes.buyer_gstin && order.notes.buyer_gstin.length > 0
          ? order.notes.buyer_gstin
          : null,
    };
  }

  async listOrdersForUser(userId: string): Promise<CourseOrderWithPayment[]> {
    const { data: orderRows } = await this.admin
      .from("course_orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (!orderRows || orderRows.length === 0) return [];

    const [{ data: payRows }, { data: unlockRows }] = await Promise.all([
      this.admin.from("course_payments").select("*").eq("user_id", userId),
      this.admin.from("course_unlocks").select("*").eq("user_id", userId),
    ]);

    const mappedPayments = (payRows ?? []).map(mapSupabaseCoursePayment);
    const mappedUnlocks: CourseUnlockRecord[] = (unlockRows ?? []).map((u) => ({
      id: u.id,
      userId: u.user_id,
      courseSlug: u.course_slug,
      levelCode: u.level_code,
      unlockSource: u.unlock_source,
      orderId: u.order_id,
      unlockedAt: u.unlocked_at,
      revokedAt: u.revoked_at,
    }));

    return orderRows.map((row) =>
      buildOrderWithPayment(
        mapSupabaseCourseOrder(row),
        mappedPayments,
        mappedUnlocks
      )
    );
  }

  async recordVerifiedPaymentAndUnlock(
    params: RecordVerifiedCoursePaymentParams
  ) {
    const existing = await this.getOrderByIdForUser(
      params.userId,
      params.orderId
    );
    if (!existing) {
      throw new CoursePaymentValidationError("Course order not found for user.");
    }
    const { order } = existing;
    if (params.currency.toUpperCase() !== "INR") {
      throw new CoursePaymentValidationError(
        `Unsupported payment currency: ${params.currency}`
      );
    }
    if (params.amountPaise !== order.totalAmountPaise) {
      throw new CoursePaymentValidationError(
        `Course payment amount mismatch: expected ${order.totalAmountPaise}, got ${params.amountPaise}.`
      );
    }

    const { data: existingPay } = await this.admin
      .from("course_payments")
      .select("*")
      .eq("razorpay_payment_id", params.razorpayPaymentId)
      .maybeSingle();

    const targetLevelCodes: PromptCourseLevelCode[] =
      order.levelCode === "ALL"
        ? [...ALL_PROMPT_COURSE_LEVEL_CODES]
        : [order.levelCode];

    const allAlreadyUnlocked = targetLevelCodes.every((code) =>
      existing.unlocks.some((u) => u.levelCode === code && u.revokedAt === null)
    );

    if (
      order.status === "paid" &&
      existingPay?.status === "captured" &&
      allAlreadyUnlocked
    ) {
      return {
        alreadyProcessed: true,
        order,
        payment: mapSupabaseCoursePayment(existingPay),
        unlock: existing.unlocks[0],
        unlocks: existing.unlocks,
        unlockedLevels: targetLevelCodes,
      };
    }

    const now = new Date().toISOString();
    const { data: savedPay, error: payErr } = await this.admin
      .from("course_payments")
      .upsert(
        {
          order_id: order.id,
          user_id: order.userId,
          razorpay_payment_id: params.razorpayPaymentId,
          razorpay_signature: params.razorpaySignature,
          signature_verified: params.signatureVerified,
          webhook_event_id:
            params.webhookEventId ?? existingPay?.webhook_event_id ?? null,
          method: params.method ?? existingPay?.method ?? "upi",
          amount_paise: params.amountPaise,
          currency: "INR",
          status: "captured",
          raw_payload: (params.rawPayload ?? {}) as unknown as Json,
          captured_at: existingPay?.captured_at ?? now,
        },
        { onConflict: "razorpay_payment_id" }
      )
      .select("*")
      .single();

    if (payErr || !savedPay) {
      throw new Error(
        `Failed to record course payment: ${payErr?.message ?? "unknown"}`
      );
    }

    await this.admin
      .from("course_orders")
      .update({ status: "paid" })
      .eq("id", order.id);

    const { data: currentUnlocks } = await this.admin
      .from("course_unlocks")
      .select("*")
      .eq("user_id", order.userId)
      .eq("course_slug", order.courseSlug);

    const activePaymentMap = new Map(
      (currentUnlocks ?? [])
        .filter((u) => u.revoked_at === null && u.unlock_source === "payment")
        .map((u) => [u.level_code, u] as const)
    );

    const rowsToUpsert = targetLevelCodes
      .filter(
        (code) => !(order.levelCode === "ALL" && activePaymentMap.has(code))
      )
      .map((code) => ({
        user_id: order.userId,
        course_slug: order.courseSlug,
        level_code: code,
        unlock_source: "payment" as const,
        order_id: order.id,
        unlocked_at: now,
        revoked_at: null,
      }));

    let savedUnlockRows = Array.from(activePaymentMap.values());
    if (rowsToUpsert.length > 0) {
      const { data: upsertedRows, error: unlockErr } = await this.admin
        .from("course_unlocks")
        .upsert(rowsToUpsert, {
          onConflict: "user_id,course_slug,level_code",
        })
        .select("*");

      if (unlockErr || !upsertedRows) {
        throw new Error(
          `Failed to grant course unlock: ${unlockErr?.message ?? "unknown"}`
        );
      }
      savedUnlockRows = [...savedUnlockRows, ...upsertedRows];
    }

    const mappedSavedUnlocks: CourseUnlockRecord[] = savedUnlockRows.map(
      (u) => ({
        id: u.id,
        userId: u.user_id,
        courseSlug: u.course_slug,
        levelCode: u.level_code,
        unlockSource: u.unlock_source,
        orderId: u.order_id,
        unlockedAt: u.unlocked_at,
        revokedAt: u.revoked_at,
      })
    );

    await this.recordAuditEvent({
      actorId: order.userId,
      actorRole: "student",
      action:
        params.source === "webhook"
          ? "course.payment.captured.webhook"
          : "course.payment.verified",
      entityType: "course_order",
      entityId: order.id,
      afterState: {
        levelCode: order.levelCode,
        unlockedLevels: targetLevelCodes,
        razorpayOrderId: order.razorpayOrderId,
        razorpayPaymentId: params.razorpayPaymentId,
        totalAmountPaise: order.totalAmountPaise,
      },
    });

    return {
      alreadyProcessed: false,
      order: { ...order, status: "paid" as const, updatedAt: now },
      payment: mapSupabaseCoursePayment(savedPay),
      unlock: mappedSavedUnlocks[0],
      unlocks: mappedSavedUnlocks,
      unlockedLevels: targetLevelCodes,
    };
  }

  async recordFailedPayment(params: RecordFailedCoursePaymentParams) {
    const existing = await this.getOrderByIdForUser(
      params.userId,
      params.orderId
    );
    if (!existing) {
      throw new CoursePaymentValidationError("Course order not found.");
    }
    const { data: savedPay, error: payErr } = await this.admin
      .from("course_payments")
      .upsert(
        {
          order_id: existing.order.id,
          user_id: existing.order.userId,
          razorpay_payment_id: params.razorpayPaymentId,
          signature_verified: false,
          webhook_event_id: params.webhookEventId ?? null,
          method: params.method ?? "upi",
          amount_paise: params.amountPaise,
          currency: "INR",
          status: "failed",
          raw_payload: (params.rawPayload ?? {}) as unknown as Json,
        },
        { onConflict: "razorpay_payment_id" }
      )
      .select("*")
      .single();

    if (payErr || !savedPay) {
      throw new Error(
        `Failed to record failed course payment: ${payErr?.message ?? "unknown"}`
      );
    }

    let finalOrder = existing.order;
    if (
      existing.order.status !== "paid" &&
      existing.order.status !== "refunded"
    ) {
      await this.admin
        .from("course_orders")
        .update({ status: "failed" })
        .eq("id", existing.order.id);
      finalOrder = { ...existing.order, status: "failed" };
    }
    return {
      order: finalOrder,
      payment: mapSupabaseCoursePayment(savedPay),
    };
  }

  async processWebhookEvent(params: {
    eventId: string;
    eventType: string;
    payload: RazorpayWebhookPayload;
  }): Promise<WebhookProcessResult> {
    const { data: existingPay } = await this.admin
      .from("course_payments")
      .select("id")
      .eq("webhook_event_id", params.eventId)
      .maybeSingle();

    if (existingPay) {
      return {
        received: true,
        event: params.eventType,
        eventId: params.eventId,
        idempotentReplay: true,
        status: "duplicate_ignored",
      };
    }

    if (
      params.eventType === "payment.captured" ||
      params.eventType === "order.paid"
    ) {
      const entity = params.payload.payload.payment?.entity;
      if (!entity) {
        return {
          received: true,
          event: params.eventType,
          eventId: params.eventId,
          idempotentReplay: false,
          status: "ignored_event",
        };
      }
      const { data: orderRow } = await this.admin
        .from("course_orders")
        .select("*")
        .eq("razorpay_order_id", entity.order_id)
        .maybeSingle();

      if (!orderRow) {
        return {
          received: true,
          event: params.eventType,
          eventId: params.eventId,
          idempotentReplay: false,
          status: "order_not_found",
        };
      }

      const res = await this.recordVerifiedPaymentAndUnlock({
        userId: orderRow.user_id,
        orderId: orderRow.id,
        razorpayPaymentId: entity.id,
        razorpaySignature: null,
        signatureVerified: true,
        webhookEventId: params.eventId,
        method: entity.method ?? "upi",
        amountPaise: entity.amount,
        currency: entity.currency,
        rawPayload: params.payload as unknown as Record<string, unknown>,
        source: "webhook",
      });

      return {
        received: true,
        event: params.eventType,
        eventId: params.eventId,
        idempotentReplay: false,
        status: res.alreadyProcessed ? "already_captured" : "unlocked",
        orderId: orderRow.id,
      };
    }

    if (params.eventType === "payment.failed") {
      const entity = params.payload.payload.payment?.entity;
      if (entity) {
        const { data: orderRow } = await this.admin
          .from("course_orders")
          .select("*")
          .eq("razorpay_order_id", entity.order_id)
          .maybeSingle();
        if (orderRow) {
          await this.recordFailedPayment({
            userId: orderRow.user_id,
            orderId: orderRow.id,
            razorpayPaymentId: entity.id,
            method: entity.method ?? "upi",
            amountPaise: entity.amount,
            currency: entity.currency,
            webhookEventId: params.eventId,
            rawPayload: params.payload as unknown as Record<string, unknown>,
          });
          return {
            received: true,
            event: params.eventType,
            eventId: params.eventId,
            idempotentReplay: false,
            status: "payment_failed",
            orderId: orderRow.id,
          };
        }
      }
    }

    if (params.eventType === "refund.processed") {
      const refundEntity = params.payload.payload.refund?.entity;
      if (refundEntity) {
        const { data: payRow } = await this.admin
          .from("course_payments")
          .select("*")
          .eq("razorpay_payment_id", refundEntity.payment_id)
          .maybeSingle();
        if (payRow) {
          const now = new Date().toISOString();
          await this.admin
            .from("course_payments")
            .update({ status: "refunded", webhook_event_id: params.eventId })
            .eq("id", payRow.id);
          await this.admin
            .from("course_orders")
            .update({ status: "refunded" })
            .eq("id", payRow.order_id);
          await this.admin
            .from("course_unlocks")
            .update({ revoked_at: now })
            .eq("user_id", payRow.user_id)
            .eq("order_id", payRow.order_id);
          return {
            received: true,
            event: params.eventType,
            eventId: params.eventId,
            idempotentReplay: false,
            status: "refunded_and_revoked",
            orderId: payRow.order_id,
          };
        }
      }
    }

    return {
      received: true,
      event: params.eventType,
      eventId: params.eventId,
      idempotentReplay: false,
      status: "ignored_event",
    };
  }

  async recordAuditEvent(params: {
    actorId: string | null;
    actorRole: string;
    action: string;
    entityType: string;
    entityId: string;
    afterState?: Record<string, unknown> | null;
  }): Promise<void> {
    await this.admin.from("audit_logs").insert({
      actor_id: params.actorId,
      actor_role: params.actorRole,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId,
      before_state: null,
      after_state: (params.afterState ?? null) as Json | null,
    });
  }
}

export function getCoursePaymentRepository(): CoursePaymentRepository {
  if (!isSupabaseConfigured()) {
    return new SandboxCoursePaymentRepository();
  }
  const admin = getServiceRoleClient();
  if (!admin) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for server-side course payment verification."
    );
  }
  return new SupabaseCoursePaymentRepository(admin);
}

export async function getUnlockedPromptCourseLevelsForCurrentUser(): Promise<{
  actor: PaymentActor | null;
  unlockedLevels: PromptCourseLevelCode[];
}> {
  const actor = await resolveCurrentPaymentActor();
  const repo = getCoursePaymentRepository();
  const unlockedLevels = await repo.getUnlockedLevelCodes(actor?.userId);
  return { actor, unlockedLevels };
}
