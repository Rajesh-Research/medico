import crypto from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { FULL_PACKAGE_CATALOG } from "@/data/catalog";
import type { LevelRoomId } from "@/data/hospital-layout";
import { isAssignedAdminRole, isSuperAdminRole } from "@/lib/admin/rbac";
import { GST_SUPPLIER_INFO } from "@/lib/payments/config";
import {
  getAuthoritativeCheckoutPrice,
  getAuthoritativeLevelPrice,
} from "@/lib/payments/razorpay";
import type {
  ActiveLevelPrice,
  CheckoutLevelCode,
  LevelUnlockRecord,
  OrderRecord,
  OrderWithPayment,
  PaymentActor,
  PaymentRecord,
  WebhookProcessResult,
} from "@/lib/payments/types";
import type { RazorpayWebhookPayload } from "@/lib/validators/payments";
import type { Database, Json } from "@/lib/supabase/database.types";
import { getSupabaseEnv, isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const ALL_LEVEL_CODES: readonly LevelRoomId[] = ["L1", "L2", "L3", "L4", "L5"];

export const SANDBOX_DEFAULT_ACTOR: PaymentActor = {
  userId: "sandbox-student-001",
  email: "learner.demo@aveeranex.com",
  fullName: "Dr. Tapaswi S",
  institutionName: "Demo Medical College (Synthetic)",
  state: "Karnataka",
  isSandbox: true,
};

export class AlreadyUnlockedError extends Error {
  readonly code = "ALREADY_UNLOCKED";
  constructor(levelCode: CheckoutLevelCode) {
    super(
      levelCode === "ALL"
        ? "All 5 AI-Ready Medico 2030 levels are already unlocked for your account."
        : `Level ${levelCode} is already unlocked for your account.`
    );
    this.name = "AlreadyUnlockedError";
  }
}

export class PaymentValidationError extends Error {
  readonly code = "PAYMENT_VALIDATION_ERROR";
  constructor(message: string) {
    super(message);
    this.name = "PaymentValidationError";
  }
}

export interface CreateOrderStoreParams {
  actor: PaymentActor;
  levelPrice: ActiveLevelPrice;
  razorpayOrderId: string;
  receiptNumber: string;
  buyerName: string;
  buyerState: string;
  buyerGstin: string | null;
}

export interface RecordVerifiedPaymentParams {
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

export interface RecordFailedPaymentParams {
  userId: string;
  orderId: string;
  razorpayPaymentId: string;
  method?: string | null;
  amountPaise: number;
  currency: string;
  webhookEventId?: string | null;
  rawPayload?: Record<string, unknown>;
}

export interface AuditEventParams {
  actorId: string | null;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  beforeState?: Record<string, unknown> | null;
  afterState?: Record<string, unknown> | null;
}

export interface PaymentRepository {
  getActiveLevelPrice(levelCode: CheckoutLevelCode): Promise<ActiveLevelPrice>;
  getUnlockedLevelCodes(userId: string): Promise<LevelRoomId[]>;
  isLevelUnlocked(
    userId: string,
    levelCode: CheckoutLevelCode
  ): Promise<boolean>;
  createOrder(params: CreateOrderStoreParams): Promise<OrderRecord>;
  getOrderByIdForUser(
    userId: string,
    orderId: string
  ): Promise<OrderWithPayment | null>;
  listOrdersForUser(userId: string): Promise<OrderWithPayment[]>;
  recordVerifiedPaymentAndUnlock(params: RecordVerifiedPaymentParams): Promise<{
    alreadyProcessed: boolean;
    order: OrderRecord;
    payment: PaymentRecord;
    unlock: LevelUnlockRecord;
    unlockedLevels: LevelRoomId[];
  }>;
  recordFailedPayment(params: RecordFailedPaymentParams): Promise<{
    order: OrderRecord;
    payment: PaymentRecord;
  }>;
  processWebhookEvent(params: {
    eventId: string;
    eventType: string;
    payload: RazorpayWebhookPayload;
  }): Promise<WebhookProcessResult>;
  recordAuditEvent(params: AuditEventParams): Promise<void>;
}

export async function resolveCurrentPaymentActor(): Promise<PaymentActor | null> {
  if (!isSupabaseConfigured()) {
    return SANDBOX_DEFAULT_ACTOR;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return null;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("email, full_name, institution_name, state")
    .eq("id", user.id)
    .maybeSingle();

  const meta = user.user_metadata ?? {};
  const metaFullName =
    typeof meta.full_name === "string" ? meta.full_name : "";
  const metaInstitution =
    typeof meta.institution_name === "string" ? meta.institution_name : "";

  return {
    userId: user.id,
    email: profile?.email || user.email || "learner@aveeranex.com",
    fullName: profile?.full_name || metaFullName || "Medical Learner",
    institutionName: profile?.institution_name || metaInstitution || "",
    state: profile?.state || "India",
    isSandbox: false,
  };
}

interface SandboxRefundRow {
  id: string;
  paymentId: string;
  orderId: string;
  userId: string;
  razorpayRefundId: string;
  amountPaise: number;
  reason: string;
  status: "processed";
  processedAt: string;
}

interface SandboxPaymentDbState {
  orders: Map<string, OrderRecord>;
  payments: Map<string, PaymentRecord>;
  unlocks: Map<string, LevelUnlockRecord>;
  refunds: Map<string, SandboxRefundRow>;
  processedWebhookEvents: Set<string>;
  auditLogs: Array<AuditEventParams & { id: string; createdAt: string }>;
}

declare global {
  var __aveeranexSandboxPayments: SandboxPaymentDbState | undefined;
}

function getSandboxState(): SandboxPaymentDbState {
  if (!globalThis.__aveeranexSandboxPayments) {
    globalThis.__aveeranexSandboxPayments = {
      orders: new Map(),
      payments: new Map(),
      unlocks: new Map(),
      refunds: new Map(),
      processedWebhookEvents: new Set(),
      auditLogs: [],
    };
  }
  return globalThis.__aveeranexSandboxPayments;
}

export function resetSandboxPaymentStore(): void {
  const state = getSandboxState();
  state.orders.clear();
  state.payments.clear();
  state.unlocks.clear();
  state.refunds.clear();
  state.processedWebhookEvents.clear();
  state.auditLogs.length = 0;
}

export function grantSandboxLevelUnlockForTests(
  levelCode: LevelRoomId,
  userId: string = SANDBOX_DEFAULT_ACTOR.userId
): LevelUnlockRecord {
  const state = getSandboxState();
  const price = getAuthoritativeLevelPrice(levelCode);
  const now = new Date().toISOString();
  const key = `${userId}:${levelCode}`;
  const record: LevelUnlockRecord = {
    id: `unlock_test_${crypto.randomBytes(4).toString("hex")}`,
    userId,
    levelId: price.levelId ?? `level_${levelCode.toLowerCase()}`,
    levelCode,
    unlockSource: "scholarship",
    orderId: null,
    unlockedAt: now,
    revokedAt: null,
  };
  state.unlocks.set(key, record);
  return record;
}

function buildOrderWithPayment(
  order: OrderRecord,
  payments: Iterable<PaymentRecord>,
  unlocks: Iterable<LevelUnlockRecord>
): OrderWithPayment {
  let matchedPayment: PaymentRecord | null = null;
  for (const p of payments) {
    if (p.orderId === order.id) {
      if (!matchedPayment || p.status === "captured" || p.status === "refunded") {
        matchedPayment = p;
      }
    }
  }

  const matchedUnlocks: LevelUnlockRecord[] = [];
  for (const u of unlocks) {
    if (
      (order.levelCode === "ALL" &&
        u.userId === order.userId &&
        u.orderId === order.id) ||
      (order.levelCode !== "ALL" &&
        u.userId === order.userId &&
        u.levelCode === order.levelCode)
    ) {
      matchedUnlocks.push(u);
    }
  }

  return {
    order,
    payment: matchedPayment,
    unlock: matchedUnlocks[0] ?? null,
    unlocks: matchedUnlocks,
    buyerName: order.notes.buyer_name ?? SANDBOX_DEFAULT_ACTOR.fullName,
    buyerEmail: order.notes.buyer_email ?? SANDBOX_DEFAULT_ACTOR.email,
    buyerInstitution:
      order.notes.buyer_institution ?? SANDBOX_DEFAULT_ACTOR.institutionName,
    buyerState: order.notes.buyer_state ?? SANDBOX_DEFAULT_ACTOR.state,
    buyerGstin:
      order.notes.buyer_gstin && order.notes.buyer_gstin.length > 0
        ? order.notes.buyer_gstin
        : null,
  };
}

class SandboxPaymentRepository implements PaymentRepository {
  async getActiveLevelPrice(
    levelCode: CheckoutLevelCode
  ): Promise<ActiveLevelPrice> {
    return getAuthoritativeCheckoutPrice(levelCode);
  }

  async getUnlockedLevelCodes(userId: string): Promise<LevelRoomId[]> {
    const sandboxAdminRoles = (
      globalThis as {
        __aveeranexSandboxAdmin?: { userRoles?: Map<string, string> };
      }
    ).__aveeranexSandboxAdmin?.userRoles;
    const assignedRole = sandboxAdminRoles?.get(userId);
    if (assignedRole && (isSuperAdminRole(assignedRole) || isAssignedAdminRole(assignedRole))) {
      return [...ALL_LEVEL_CODES];
    }

    const state = getSandboxState();
    const result: LevelRoomId[] = [];
    for (const unlock of state.unlocks.values()) {
      if (unlock.userId === userId && unlock.revokedAt === null) {
        result.push(unlock.levelCode);
      }
    }
    return result.sort();
  }

  async isLevelUnlocked(
    userId: string,
    levelCode: CheckoutLevelCode
  ): Promise<boolean> {
    const unlocked = await this.getUnlockedLevelCodes(userId);
    if (levelCode === "ALL") {
      return ALL_LEVEL_CODES.every((code) => unlocked.includes(code));
    }
    return unlocked.includes(levelCode);
  }

  async createOrder(params: CreateOrderStoreParams): Promise<OrderRecord> {
    const already = await this.isLevelUnlocked(
      params.actor.userId,
      params.levelPrice.levelCode
    );
    if (already) {
      throw new AlreadyUnlockedError(params.levelPrice.levelCode);
    }

    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const order: OrderRecord = {
      id,
      userId: params.actor.userId,
      levelPriceId: params.levelPrice.levelPriceId,
      levelId: params.levelPrice.levelId,
      levelCode: params.levelPrice.levelCode,
      levelTitle: params.levelPrice.title,
      roomName: params.levelPrice.roomName,
      sku: params.levelPrice.sku,
      razorpayOrderId: params.razorpayOrderId,
      receiptNumber: params.receiptNumber,
      currency: "INR",
      baseAmountPaise: params.levelPrice.baseAmountPaise,
      gstAmountPaise: params.levelPrice.gstAmountPaise,
      totalAmountPaise: params.levelPrice.totalAmountPaise,
      status: "created",
      notes: {
        level_code: params.levelPrice.levelCode,
        level_title: params.levelPrice.title,
        room_name: params.levelPrice.roomName,
        sku: params.levelPrice.sku,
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

    getSandboxState().orders.set(order.id, order);
    return order;
  }

  async getOrderByIdForUser(
    userId: string,
    orderId: string
  ): Promise<OrderWithPayment | null> {
    const state = getSandboxState();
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

  async listOrdersForUser(userId: string): Promise<OrderWithPayment[]> {
    const state = getSandboxState();
    const userOrders = Array.from(state.orders.values())
      .filter((o) => o.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return userOrders.map((order) =>
      buildOrderWithPayment(
        order,
        state.payments.values(),
        state.unlocks.values()
      )
    );
  }

  async recordVerifiedPaymentAndUnlock(
    params: RecordVerifiedPaymentParams
  ): Promise<{
    alreadyProcessed: boolean;
    order: OrderRecord;
    payment: PaymentRecord;
    unlock: LevelUnlockRecord;
    unlockedLevels: LevelRoomId[];
  }> {
    const state = getSandboxState();
    const order = state.orders.get(params.orderId);
    if (!order || order.userId !== params.userId) {
      throw new PaymentValidationError("Order not found for user.");
    }

    if (params.currency.toUpperCase() !== "INR") {
      throw new PaymentValidationError(
        `Unsupported payment currency: ${params.currency}`
      );
    }

    if (params.amountPaise !== order.totalAmountPaise) {
      throw new PaymentValidationError(
        `Payment amount mismatch: expected ${order.totalAmountPaise} paise, received ${params.amountPaise} paise.`
      );
    }

    const targetCodes: LevelRoomId[] =
      order.levelCode === "ALL" ? [...ALL_LEVEL_CODES] : [order.levelCode];

    const existingByPaymentId = Array.from(state.payments.values()).find(
      (p) => p.razorpayPaymentId === params.razorpayPaymentId
    );
    const existingTargetUnlocks = targetCodes
      .map((code) => state.unlocks.get(`${order.userId}:${code}`))
      .filter((u): u is LevelUnlockRecord => Boolean(u && u.revokedAt === null));

    if (
      order.status === "paid" &&
      existingByPaymentId &&
      existingByPaymentId.status === "captured" &&
      existingTargetUnlocks.length === targetCodes.length
    ) {
      return {
        alreadyProcessed: true,
        order,
        payment: existingByPaymentId,
        unlock: existingTargetUnlocks[0],
        unlockedLevels: targetCodes,
      };
    }

    const now = new Date().toISOString();
    const payment: PaymentRecord = {
      id: existingByPaymentId?.id ?? crypto.randomUUID(),
      orderId: order.id,
      userId: order.userId,
      razorpayPaymentId: params.razorpayPaymentId,
      razorpaySignature: params.razorpaySignature,
      signatureVerified: params.signatureVerified,
      webhookEventId:
        params.webhookEventId ?? existingByPaymentId?.webhookEventId ?? null,
      method: params.method ?? existingByPaymentId?.method ?? "upi",
      amountPaise: params.amountPaise,
      currency: "INR",
      status: "captured",
      capturedAt: existingByPaymentId?.capturedAt ?? now,
      createdAt: existingByPaymentId?.createdAt ?? now,
      updatedAt: now,
    };
    state.payments.set(payment.id, payment);

    const updatedOrder: OrderRecord = {
      ...order,
      status: "paid",
      updatedAt: now,
    };
    state.orders.set(order.id, updatedOrder);

    const createdUnlocks: LevelUnlockRecord[] = [];
    for (const code of targetCodes) {
      const unlockKey = `${order.userId}:${code}`;
      const existingUnlock = state.unlocks.get(unlockKey);
      const levelMeta = getAuthoritativeCheckoutPrice(code);
      const unlock: LevelUnlockRecord = {
        id: existingUnlock?.id ?? crypto.randomUUID(),
        userId: order.userId,
        levelId: levelMeta.levelId ?? `level_${code.toLowerCase()}`,
        levelCode: code,
        unlockSource: "payment",
        orderId: order.id,
        unlockedAt: now,
        revokedAt: null,
      };
      state.unlocks.set(unlockKey, unlock);
      createdUnlocks.push(unlock);
    }

    await this.recordAuditEvent({
      actorId: order.userId,
      actorRole: "student",
      action:
        params.source === "webhook"
          ? "payment.captured.webhook"
          : "payment.verified",
      entityType: "order",
      entityId: order.id,
      afterState: {
        levelCode: order.levelCode,
        unlockedLevels: targetCodes,
        razorpayOrderId: order.razorpayOrderId,
        razorpayPaymentId: params.razorpayPaymentId,
        totalAmountPaise: order.totalAmountPaise,
      },
    });

    return {
      alreadyProcessed: false,
      order: updatedOrder,
      payment,
      unlock: createdUnlocks[0],
      unlockedLevels: targetCodes,
    };
  }

  async recordFailedPayment(params: RecordFailedPaymentParams) {
    const state = getSandboxState();
    const order = state.orders.get(params.orderId);
    if (!order || order.userId !== params.userId) {
      throw new PaymentValidationError("Order not found for user.");
    }

    const now = new Date().toISOString();
    const existingByPaymentId = Array.from(state.payments.values()).find(
      (p) => p.razorpayPaymentId === params.razorpayPaymentId
    );
    const payment: PaymentRecord = {
      id: existingByPaymentId?.id ?? crypto.randomUUID(),
      orderId: order.id,
      userId: order.userId,
      razorpayPaymentId: params.razorpayPaymentId,
      razorpaySignature: null,
      signatureVerified: false,
      webhookEventId:
        params.webhookEventId ?? existingByPaymentId?.webhookEventId ?? null,
      method: params.method ?? "upi",
      amountPaise: params.amountPaise,
      currency: "INR",
      status: "failed",
      capturedAt: null,
      createdAt: existingByPaymentId?.createdAt ?? now,
      updatedAt: now,
    };
    state.payments.set(payment.id, payment);

    const updatedOrder: OrderRecord =
      order.status === "paid" || order.status === "refunded"
        ? order
        : {
            ...order,
            status: "failed",
            updatedAt: now,
          };
    state.orders.set(order.id, updatedOrder);

    return { order: updatedOrder, payment };
  }

  async processWebhookEvent(params: {
    eventId: string;
    eventType: string;
    payload: RazorpayWebhookPayload;
  }): Promise<WebhookProcessResult> {
    const state = getSandboxState();
    if (state.processedWebhookEvents.has(params.eventId)) {
      return {
        received: true,
        event: params.eventType,
        eventId: params.eventId,
        idempotentReplay: true,
        status: "duplicate_ignored",
      };
    }

    let result: WebhookProcessResult = {
      received: true,
      event: params.eventType,
      eventId: params.eventId,
      idempotentReplay: false,
      status: "ignored_event",
    };

    if (
      params.eventType === "payment.captured" ||
      params.eventType === "order.paid"
    ) {
      const entity = params.payload.payload.payment?.entity;
      if (!entity) {
        throw new PaymentValidationError(
          `Missing payment entity on ${params.eventType} webhook.`
        );
      }

      const order = Array.from(state.orders.values()).find(
        (o) => o.razorpayOrderId === entity.order_id
      );

      if (!order) {
        result = {
          received: true,
          event: params.eventType,
          eventId: params.eventId,
          idempotentReplay: false,
          status: "order_not_found",
        };
      } else {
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

        result = {
          received: true,
          event: params.eventType,
          eventId: params.eventId,
          idempotentReplay: false,
          status: res.alreadyProcessed ? "already_captured" : "unlocked",
          orderId: order.id,
          unlockedLevel: order.levelCode,
          unlockedLevels: res.unlockedLevels,
        };
      }
    } else if (params.eventType === "payment.failed") {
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
          result = {
            received: true,
            event: params.eventType,
            eventId: params.eventId,
            idempotentReplay: false,
            status: order.status === "paid" ? "paid_preserved" : "payment_failed",
            orderId: order.id,
          };
        }
      }
    } else if (params.eventType === "refund.processed") {
      const refundEntity = params.payload.payload.refund?.entity;
      if (!refundEntity) {
        throw new PaymentValidationError(
          "Missing refund entity on refund.processed webhook."
        );
      }
      const payment = Array.from(state.payments.values()).find(
        (p) => p.razorpayPaymentId === refundEntity.payment_id
      );
      if (payment) {
        const order = state.orders.get(payment.orderId);
        const now = new Date().toISOString();

        state.payments.set(payment.id, {
          ...payment,
          status: "refunded",
          webhookEventId: params.eventId,
          updatedAt: now,
        });

        if (order) {
          state.orders.set(order.id, {
            ...order,
            status: "refunded",
            updatedAt: now,
          });

          for (const [unlockKey, existingUnlock] of state.unlocks.entries()) {
            if (
              existingUnlock.userId === order.userId &&
              existingUnlock.orderId === order.id
            ) {
              state.unlocks.set(unlockKey, {
                ...existingUnlock,
                revokedAt: now,
              });
            }
          }

          state.refunds.set(refundEntity.id, {
            id: crypto.randomUUID(),
            paymentId: payment.id,
            orderId: order.id,
            userId: order.userId,
            razorpayRefundId: refundEntity.id,
            amountPaise: refundEntity.amount,
            reason: "Razorpay webhook refund.processed",
            status: "processed",
            processedAt: now,
          });

          result = {
            received: true,
            event: params.eventType,
            eventId: params.eventId,
            idempotentReplay: false,
            status: "refunded_and_revoked",
            orderId: order.id,
            revokedLevel: order.levelCode,
          };
        }
      }
    }

    state.processedWebhookEvents.add(params.eventId);
    await this.recordAuditEvent({
      actorId: null,
      actorRole: "webhook",
      action: `webhook.${params.eventType}`,
      entityType: "razorpay_webhook",
      entityId: params.eventId,
      afterState: result as unknown as Record<string, unknown>,
    });

    return result;
  }

  async recordAuditEvent(params: AuditEventParams): Promise<void> {
    getSandboxState().auditLogs.push({
      ...params,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    });
  }
}

function getServiceRoleClient(): SupabaseClient<Database> | null {
  const env = getSupabaseEnv();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (
    !env ||
    !serviceKey ||
    serviceKey === "your-supabase-service-role-key"
  ) {
    return null;
  }

  return createClient<Database>(env.url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function mapSupabaseOrderRow(
  row: Database["public"]["Tables"]["orders"]["Row"],
  levelMeta: {
    code: CheckoutLevelCode;
    title: string;
    roomName: string;
    sku: string;
  }
): OrderRecord {
  const notesRecord: Record<string, string> = {};
  if (row.notes && typeof row.notes === "object" && !Array.isArray(row.notes)) {
    for (const [k, v] of Object.entries(row.notes)) {
      if (typeof v === "string") notesRecord[k] = v;
    }
  }

  return {
    id: row.id,
    userId: row.user_id,
    levelPriceId: row.level_price_id,
    levelId: row.level_id,
    levelCode:
      notesRecord.level_code === "ALL"
        ? "ALL"
        : (notesRecord.level_code as CheckoutLevelCode | undefined) ??
          levelMeta.code,
    levelTitle: notesRecord.level_title ?? levelMeta.title,
    roomName: notesRecord.room_name ?? levelMeta.roomName,
    sku: notesRecord.sku ?? levelMeta.sku,
    razorpayOrderId: row.razorpay_order_id,
    receiptNumber: row.receipt_number,
    currency: "INR",
    baseAmountPaise: row.base_amount_paise,
    gstAmountPaise: row.gst_amount_paise,
    totalAmountPaise: row.total_amount_paise,
    status: row.status,
    notes: notesRecord,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSupabasePaymentRow(
  row: Database["public"]["Tables"]["payments"]["Row"]
): PaymentRecord {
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

class SupabasePaymentRepository implements PaymentRepository {
  constructor(private readonly admin: SupabaseClient<Database>) {}

  async getActiveLevelPrice(
    levelCode: CheckoutLevelCode
  ): Promise<ActiveLevelPrice> {
    if (levelCode === "ALL") {
      const { data: priceRow, error: priceError } = await this.admin
        .from("level_prices")
        .select("*")
        .eq("sku", FULL_PACKAGE_CATALOG.sku)
        .eq("is_active", true)
        .eq("is_bundle", true)
        .order("effective_from", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (priceError || !priceRow) {
        throw new PaymentValidationError(
          "No active INR price found for AI-Ready Medico 2030 - 5 Levels package."
        );
      }

      if (
        priceRow.total_amount_paise !==
        priceRow.base_amount_paise + priceRow.gst_amount_paise
      ) {
        throw new PaymentValidationError(
          `Price GST invariant mismatch on SKU ${priceRow.sku}.`
        );
      }

      return {
        levelPriceId: priceRow.id,
        levelId: null,
        levelCode: "ALL",
        levelNumber: 0,
        title: FULL_PACKAGE_CATALOG.title,
        roomName: FULL_PACKAGE_CATALOG.roomName,
        sku: priceRow.sku,
        currency: "INR",
        baseAmountPaise: priceRow.base_amount_paise,
        gstRateBps: priceRow.gst_rate_bps,
        gstAmountPaise: priceRow.gst_amount_paise,
        totalAmountPaise: priceRow.total_amount_paise,
        isBundle: true,
        unlockLevelCodes: [...ALL_LEVEL_CODES],
      };
    }

    const { data: levelRow, error: levelError } = await this.admin
      .from("levels")
      .select("id, level_number, code, title, room_name")
      .eq("code", levelCode)
      .single();

    if (levelError || !levelRow) {
      throw new PaymentValidationError(
        `Level ${levelCode} not found in database.`
      );
    }

    const { data: priceRow, error: priceError } = await this.admin
      .from("level_prices")
      .select("*")
      .eq("level_id", levelRow.id)
      .eq("is_active", true)
      .eq("is_bundle", false)
      .order("effective_from", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (priceError || !priceRow) {
      throw new PaymentValidationError(
        `No active INR price found for level ${levelCode}.`
      );
    }

    if (
      priceRow.total_amount_paise !==
      priceRow.base_amount_paise + priceRow.gst_amount_paise
    ) {
      throw new PaymentValidationError(
        `Price GST invariant mismatch on SKU ${priceRow.sku}.`
      );
    }

    return {
      levelPriceId: priceRow.id,
      levelId: levelRow.id,
      levelCode: levelRow.code,
      levelNumber: levelRow.level_number as 1 | 2 | 3 | 4 | 5,
      title: levelRow.title,
      roomName: levelRow.room_name,
      sku: priceRow.sku,
      currency: "INR",
      baseAmountPaise: priceRow.base_amount_paise,
      gstRateBps: priceRow.gst_rate_bps,
      gstAmountPaise: priceRow.gst_amount_paise,
      totalAmountPaise: priceRow.total_amount_paise,
      isBundle: priceRow.is_bundle,
      unlockLevelCodes: [levelRow.code],
    };
  }

  async getUnlockedLevelCodes(userId: string): Promise<LevelRoomId[]> {
    // Super Admin and assigned Admin accounts receive complimentary access to all 5 levels
    // so they can examine every station and earn official certification.
    const { data: profileRow } = await this.admin
      .from("profiles")
      .select("role_id")
      .eq("id", userId)
      .maybeSingle();

    if (profileRow?.role_id) {
      const { data: roleRow } = await this.admin
        .from("roles")
        .select("slug")
        .eq("id", profileRow.role_id)
        .maybeSingle();
      if (
        roleRow?.slug &&
        (isSuperAdminRole(roleRow.slug) || isAssignedAdminRole(roleRow.slug))
      ) {
        return [...ALL_LEVEL_CODES];
      }
    }

    const { data: unlocks } = await this.admin
      .from("level_unlocks")
      .select("level_id")
      .eq("user_id", userId)
      .is("revoked_at", null);

    if (!unlocks || unlocks.length === 0) {
      return [];
    }

    const levelIds = unlocks.map((u) => u.level_id);
    const { data: levelRows } = await this.admin
      .from("levels")
      .select("code")
      .in("id", levelIds);

    return (levelRows ?? []).map((r) => r.code).sort();
  }

  async isLevelUnlocked(
    userId: string,
    levelCode: CheckoutLevelCode
  ): Promise<boolean> {
    const codes = await this.getUnlockedLevelCodes(userId);
    if (levelCode === "ALL") {
      return ALL_LEVEL_CODES.every((c) => codes.includes(c));
    }
    return codes.includes(levelCode);
  }

  async createOrder(params: CreateOrderStoreParams): Promise<OrderRecord> {
    const already = await this.isLevelUnlocked(
      params.actor.userId,
      params.levelPrice.levelCode
    );
    if (already) {
      throw new AlreadyUnlockedError(params.levelPrice.levelCode);
    }

    const notes: Record<string, string> = {
      level_code: params.levelPrice.levelCode,
      level_title: params.levelPrice.title,
      room_name: params.levelPrice.roomName,
      sku: params.levelPrice.sku,
      buyer_name: params.buyerName,
      buyer_email: params.actor.email,
      buyer_institution: params.actor.institutionName,
      buyer_state: params.buyerState,
      buyer_gstin: params.buyerGstin ?? "",
      sac_code: GST_SUPPLIER_INFO.sacCode,
      gst_rate_percent: String(GST_SUPPLIER_INFO.gstRatePercent),
    };

    const { data, error } = await this.admin
      .from("orders")
      .insert({
        user_id: params.actor.userId,
        level_price_id: params.levelPrice.levelPriceId,
        level_id: params.levelPrice.levelId,
        razorpay_order_id: params.razorpayOrderId,
        receipt_number: params.receiptNumber,
        currency: "INR",
        base_amount_paise: params.levelPrice.baseAmountPaise,
        gst_amount_paise: params.levelPrice.gstAmountPaise,
        total_amount_paise: params.levelPrice.totalAmountPaise,
        status: "created",
        notes: notes as unknown as Json,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(`Failed to persist order: ${error?.message ?? "unknown"}`);
    }

    return mapSupabaseOrderRow(data, {
      code: params.levelPrice.levelCode,
      title: params.levelPrice.title,
      roomName: params.levelPrice.roomName,
      sku: params.levelPrice.sku,
    });
  }

  private async resolveLevelMetaMap(): Promise<
    Map<string, { code: LevelRoomId; title: string; roomName: string; sku: string }>
  > {
    const { data: levels } = await this.admin
      .from("levels")
      .select("id, code, title, room_name, level_number");

    const map = new Map<
      string,
      { code: LevelRoomId; title: string; roomName: string; sku: string }
    >();
    for (const lvl of levels ?? []) {
      map.set(lvl.id, {
        code: lvl.code,
        title: lvl.title,
        roomName: lvl.room_name,
        sku: `DWC_LEVEL_${lvl.level_number}`,
      });
    }
    return map;
  }

  private resolveOrderFallbackMeta(
    row: Database["public"]["Tables"]["orders"]["Row"],
    levelMetaMap: Map<
      string,
      { code: LevelRoomId; title: string; roomName: string; sku: string }
    >
  ): {
    code: CheckoutLevelCode;
    title: string;
    roomName: string;
    sku: string;
  } {
    if (row.level_id && levelMetaMap.has(row.level_id)) {
      return levelMetaMap.get(row.level_id)!;
    }
    const notesObj =
      row.notes && typeof row.notes === "object" && !Array.isArray(row.notes)
        ? (row.notes as Record<string, unknown>)
        : {};
    if (notesObj.level_code === "ALL" || !row.level_id) {
      return {
        code: "ALL",
        title: FULL_PACKAGE_CATALOG.title,
        roomName: FULL_PACKAGE_CATALOG.roomName,
        sku: FULL_PACKAGE_CATALOG.sku,
      };
    }
    return {
      code: "L1",
      title: "AI Aware",
      roomName: "AI Discovery Lab",
      sku: "DWC_LEVEL_1",
    };
  }

  async getOrderByIdForUser(
    userId: string,
    orderId: string
  ): Promise<OrderWithPayment | null> {
    const { data: orderRow } = await this.admin
      .from("orders")
      .select("*")
      .eq("id", orderId)
      .eq("user_id", userId)
      .maybeSingle();

    if (!orderRow) {
      return null;
    }

    const levelMetaMap = await this.resolveLevelMetaMap();
    const meta = this.resolveOrderFallbackMeta(orderRow, levelMetaMap);
    const order = mapSupabaseOrderRow(orderRow, meta);

    const { data: paymentRows } = await this.admin
      .from("payments")
      .select("*")
      .eq("order_id", order.id)
      .order("created_at", { ascending: false });

    const { data: unlockRows } = orderRow.level_id
      ? await this.admin
          .from("level_unlocks")
          .select("*")
          .eq("user_id", userId)
          .eq("level_id", orderRow.level_id)
      : await this.admin
          .from("level_unlocks")
          .select("*")
          .eq("user_id", userId)
          .eq("order_id", orderRow.id);

    const unlocks: LevelUnlockRecord[] = (unlockRows ?? []).map((u) => {
      const m = levelMetaMap.get(u.level_id);
      return {
        id: u.id,
        userId: u.user_id,
        levelId: u.level_id,
        levelCode: m?.code ?? "L1",
        unlockSource: u.unlock_source,
        orderId: u.order_id,
        unlockedAt: u.unlocked_at,
        revokedAt: u.revoked_at,
      };
    });

    const payment =
      paymentRows && paymentRows.length > 0
        ? mapSupabasePaymentRow(paymentRows[0])
        : null;

    return {
      order,
      payment,
      unlock: unlocks[0] ?? null,
      unlocks,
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

  async listOrdersForUser(userId: string): Promise<OrderWithPayment[]> {
    const { data: orderRows } = await this.admin
      .from("orders")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (!orderRows || orderRows.length === 0) {
      return [];
    }

    const levelMetaMap = await this.resolveLevelMetaMap();
    const { data: paymentRows } = await this.admin
      .from("payments")
      .select("*")
      .eq("user_id", userId);
    const { data: unlockRows } = await this.admin
      .from("level_unlocks")
      .select("*")
      .eq("user_id", userId);

    const mappedPayments = (paymentRows ?? []).map(mapSupabasePaymentRow);
    const mappedUnlocks: LevelUnlockRecord[] = (unlockRows ?? []).map((u) => {
      const meta = levelMetaMap.get(u.level_id);
      return {
        id: u.id,
        userId: u.user_id,
        levelId: u.level_id,
        levelCode: meta?.code ?? "L1",
        unlockSource: u.unlock_source,
        orderId: u.order_id,
        unlockedAt: u.unlocked_at,
        revokedAt: u.revoked_at,
      };
    });

    return orderRows.map((row) => {
      const meta = this.resolveOrderFallbackMeta(row, levelMetaMap);
      const order = mapSupabaseOrderRow(row, meta);
      return buildOrderWithPayment(order, mappedPayments, mappedUnlocks);
    });
  }

  async recordVerifiedPaymentAndUnlock(
    params: RecordVerifiedPaymentParams
  ): Promise<{
    alreadyProcessed: boolean;
    order: OrderRecord;
    payment: PaymentRecord;
    unlock: LevelUnlockRecord;
    unlockedLevels: LevelRoomId[];
  }> {
    const existingWithOrder = await this.getOrderByIdForUser(
      params.userId,
      params.orderId
    );
    if (!existingWithOrder) {
      throw new PaymentValidationError("Order not found for user.");
    }

    const order = existingWithOrder.order;
    if (params.currency.toUpperCase() !== "INR") {
      throw new PaymentValidationError(
        `Unsupported payment currency: ${params.currency}`
      );
    }
    if (params.amountPaise !== order.totalAmountPaise) {
      throw new PaymentValidationError(
        `Payment amount mismatch: expected ${order.totalAmountPaise} paise, received ${params.amountPaise} paise.`
      );
    }

    const targetCodes: LevelRoomId[] =
      order.levelCode === "ALL" ? [...ALL_LEVEL_CODES] : [order.levelCode];

    const { data: existingPaymentRow } = await this.admin
      .from("payments")
      .select("*")
      .eq("razorpay_payment_id", params.razorpayPaymentId)
      .maybeSingle();

    const activeExistingUnlocks = (existingWithOrder.unlocks ?? []).filter(
      (u) => u.revokedAt === null
    );
    if (
      order.status === "paid" &&
      existingPaymentRow?.status === "captured" &&
      activeExistingUnlocks.length >= targetCodes.length
    ) {
      return {
        alreadyProcessed: true,
        order,
        payment: mapSupabasePaymentRow(existingPaymentRow),
        unlock: activeExistingUnlocks[0],
        unlockedLevels: targetCodes,
      };
    }

    const now = new Date().toISOString();
    const { data: savedPayment, error: paymentErr } = await this.admin
      .from("payments")
      .upsert(
        {
          order_id: order.id,
          user_id: order.userId,
          razorpay_payment_id: params.razorpayPaymentId,
          razorpay_signature: params.razorpaySignature,
          signature_verified: params.signatureVerified,
          webhook_event_id:
            params.webhookEventId ?? existingPaymentRow?.webhook_event_id ?? null,
          method: params.method ?? existingPaymentRow?.method ?? "upi",
          amount_paise: params.amountPaise,
          currency: "INR",
          status: "captured",
          raw_payload: (params.rawPayload ?? {}) as unknown as Json,
          captured_at: existingPaymentRow?.captured_at ?? now,
        },
        { onConflict: "razorpay_payment_id" }
      )
      .select("*")
      .single();

    if (paymentErr || !savedPayment) {
      throw new Error(
        `Failed to record verified payment: ${paymentErr?.message ?? "unknown"}`
      );
    }

    await this.admin
      .from("orders")
      .update({ status: "paid" })
      .eq("id", order.id);

    const { data: targetLevelRows, error: targetLevelsErr } = await this.admin
      .from("levels")
      .select("id, code")
      .in("code", targetCodes);

    if (targetLevelsErr || !targetLevelRows || targetLevelRows.length === 0) {
      throw new Error(
        `Failed to resolve target levels for unlock: ${targetLevelsErr?.message ?? "none found"}`
      );
    }

    const createdUnlocks: LevelUnlockRecord[] = [];
    for (const lvlRow of targetLevelRows) {
      const { data: unlockRow, error: unlockErr } = await this.admin
        .from("level_unlocks")
        .upsert(
          {
            user_id: order.userId,
            level_id: lvlRow.id,
            unlock_source: "payment",
            order_id: order.id,
            unlocked_at: now,
            revoked_at: null,
          },
          { onConflict: "user_id,level_id" }
        )
        .select("*")
        .single();

      if (unlockErr || !unlockRow) {
        throw new Error(
          `Failed to grant level unlock: ${unlockErr?.message ?? "unknown"}`
        );
      }

      const { data: existingProgress } = await this.admin
        .from("student_progress")
        .select("id, status")
        .eq("user_id", order.userId)
        .eq("level_id", lvlRow.id)
        .maybeSingle();

      if (!existingProgress || existingProgress.status === "locked") {
        await this.admin.from("student_progress").upsert(
          {
            user_id: order.userId,
            level_id: lvlRow.id,
            status: "unlocked",
          },
          { onConflict: "user_id,level_id" }
        );
      }

      createdUnlocks.push({
        id: unlockRow.id,
        userId: unlockRow.user_id,
        levelId: unlockRow.level_id,
        levelCode: lvlRow.code,
        unlockSource: unlockRow.unlock_source,
        orderId: unlockRow.order_id,
        unlockedAt: unlockRow.unlocked_at,
        revokedAt: unlockRow.revoked_at,
      });
    }

    await this.recordAuditEvent({
      actorId: order.userId,
      actorRole: "student",
      action:
        params.source === "webhook"
          ? "payment.captured.webhook"
          : "payment.verified",
      entityType: "order",
      entityId: order.id,
      afterState: {
        levelCode: order.levelCode,
        unlockedLevels: targetCodes,
        razorpayOrderId: order.razorpayOrderId,
        razorpayPaymentId: params.razorpayPaymentId,
        totalAmountPaise: order.totalAmountPaise,
      },
    });

    return {
      alreadyProcessed: false,
      order: { ...order, status: "paid" as const, updatedAt: now },
      payment: mapSupabasePaymentRow(savedPayment),
      unlock: createdUnlocks[0],
      unlockedLevels: targetCodes,
    };
  }

  async recordFailedPayment(params: RecordFailedPaymentParams) {
    const existing = await this.getOrderByIdForUser(params.userId, params.orderId);
    if (!existing) {
      throw new PaymentValidationError("Order not found for user.");
    }

    const { data: savedPayment, error: paymentErr } = await this.admin
      .from("payments")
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

    if (paymentErr || !savedPayment) {
      throw new Error(
        `Failed to record failed payment: ${paymentErr?.message ?? "unknown"}`
      );
    }

    let finalOrder = existing.order;
    if (
      existing.order.status !== "paid" &&
      existing.order.status !== "refunded"
    ) {
      await this.admin
        .from("orders")
        .update({ status: "failed" })
        .eq("id", existing.order.id);
      finalOrder = { ...existing.order, status: "failed" };
    }

    return {
      order: finalOrder,
      payment: mapSupabasePaymentRow(savedPayment),
    };
  }

  async processWebhookEvent(params: {
    eventId: string;
    eventType: string;
    payload: RazorpayWebhookPayload;
  }): Promise<WebhookProcessResult> {
    const [{ data: existingPayment }, { data: existingAudit }] =
      await Promise.all([
        this.admin
          .from("payments")
          .select("id")
          .eq("webhook_event_id", params.eventId)
          .maybeSingle(),
        this.admin
          .from("audit_logs")
          .select("id")
          .eq("entity_type", "razorpay_webhook")
          .eq("entity_id", params.eventId)
          .maybeSingle(),
      ]);

    if (existingPayment || existingAudit) {
      return {
        received: true,
        event: params.eventType,
        eventId: params.eventId,
        idempotentReplay: true,
        status: "duplicate_ignored",
      };
    }

    let result: WebhookProcessResult = {
      received: true,
      event: params.eventType,
      eventId: params.eventId,
      idempotentReplay: false,
      status: "ignored_event",
    };

    if (
      params.eventType === "payment.captured" ||
      params.eventType === "order.paid"
    ) {
      const entity = params.payload.payload.payment?.entity;
      if (!entity) {
        throw new PaymentValidationError(
          `Missing payment entity on ${params.eventType} webhook.`
        );
      }

      const { data: orderRow } = await this.admin
        .from("orders")
        .select("*")
        .eq("razorpay_order_id", entity.order_id)
        .maybeSingle();

      if (!orderRow) {
        result = {
          received: true,
          event: params.eventType,
          eventId: params.eventId,
          idempotentReplay: false,
          status: "order_not_found",
        };
      } else {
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

        result = {
          received: true,
          event: params.eventType,
          eventId: params.eventId,
          idempotentReplay: false,
          status: res.alreadyProcessed ? "already_captured" : "unlocked",
          orderId: orderRow.id,
          unlockedLevel: res.order.levelCode,
          unlockedLevels: res.unlockedLevels,
        };
      }
    } else if (params.eventType === "payment.failed") {
      const entity = params.payload.payload.payment?.entity;
      if (entity) {
        const { data: orderRow } = await this.admin
          .from("orders")
          .select("*")
          .eq("razorpay_order_id", entity.order_id)
          .maybeSingle();

        if (orderRow) {
          const failedRes = await this.recordFailedPayment({
            userId: orderRow.user_id,
            orderId: orderRow.id,
            razorpayPaymentId: entity.id,
            method: entity.method ?? "upi",
            amountPaise: entity.amount,
            currency: entity.currency,
            webhookEventId: params.eventId,
            rawPayload: params.payload as unknown as Record<string, unknown>,
          });

          result = {
            received: true,
            event: params.eventType,
            eventId: params.eventId,
            idempotentReplay: false,
            status:
              failedRes.order.status === "paid"
                ? "paid_preserved"
                : "payment_failed",
            orderId: orderRow.id,
          };
        }
      }
    } else if (params.eventType === "refund.processed") {
      const refundEntity = params.payload.payload.refund?.entity;
      if (!refundEntity) {
        throw new PaymentValidationError(
          "Missing refund entity on refund.processed webhook."
        );
      }

      const { data: paymentRow } = await this.admin
        .from("payments")
        .select("*")
        .eq("razorpay_payment_id", refundEntity.payment_id)
        .maybeSingle();

      if (paymentRow) {
        const now = new Date().toISOString();
        await this.admin
          .from("payments")
          .update({
            status: "refunded",
            webhook_event_id: params.eventId,
          })
          .eq("id", paymentRow.id);

        await this.admin
          .from("orders")
          .update({ status: "refunded" })
          .eq("id", paymentRow.order_id);

        await this.admin
          .from("refunds")
          .upsert(
            {
              payment_id: paymentRow.id,
              order_id: paymentRow.order_id,
              user_id: paymentRow.user_id,
              razorpay_refund_id: refundEntity.id,
              amount_paise: refundEntity.amount,
              reason: "Razorpay webhook refund.processed",
              status: "processed",
              processed_at: now,
            },
            { onConflict: "razorpay_refund_id" }
          );

        const { data: orderRow } = await this.admin
          .from("orders")
          .select("level_id")
          .eq("id", paymentRow.order_id)
          .maybeSingle();

        let revokedLevel: CheckoutLevelCode | undefined;
        await this.admin
          .from("level_unlocks")
          .update({ revoked_at: now })
          .eq("user_id", paymentRow.user_id)
          .eq("order_id", paymentRow.order_id);

        if (orderRow?.level_id) {
          const { data: lvl } = await this.admin
            .from("levels")
            .select("code")
            .eq("id", orderRow.level_id)
            .maybeSingle();
          revokedLevel = lvl?.code;
        } else {
          revokedLevel = "ALL";
        }

        result = {
          received: true,
          event: params.eventType,
          eventId: params.eventId,
          idempotentReplay: false,
          status: "refunded_and_revoked",
          orderId: paymentRow.order_id,
          revokedLevel,
        };
      }
    }

    await this.recordAuditEvent({
      actorId: null,
      actorRole: "webhook",
      action: `webhook.${params.eventType}`,
      entityType: "razorpay_webhook",
      entityId: params.eventId,
      afterState: result as unknown as Record<string, unknown>,
    });

    return result;
  }

  async recordAuditEvent(params: AuditEventParams): Promise<void> {
    await this.admin.from("audit_logs").insert({
      actor_id: params.actorId,
      actor_role: params.actorRole,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId,
      before_state: (params.beforeState ?? null) as Json | null,
      after_state: (params.afterState ?? null) as Json | null,
    });
  }
}

export function getPaymentRepository(): PaymentRepository {
  if (!isSupabaseConfigured()) {
    return new SandboxPaymentRepository();
  }

  const admin = getServiceRoleClient();
  if (!admin) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is required for server-side payment verification and unlock enforcement."
    );
  }

  return new SupabasePaymentRepository(admin);
}

export function getSandboxPaymentSnapshotForAdmin() {
  const state = getSandboxState();
  return {
    orders: Array.from(state.orders.values()),
    payments: Array.from(state.payments.values()),
    unlocks: Array.from(state.unlocks.values()),
    refunds: Array.from(state.refunds.values()),
    auditLogs: [...state.auditLogs],
  };
}

export function adminSetSandboxLevelUnlock(params: {
  targetUserId: string;
  levelCode: LevelRoomId;
  action: "grant" | "revoke";
  preserveActivePayment?: boolean;
}): LevelUnlockRecord | null {
  const state = getSandboxState();
  const key = `${params.targetUserId}:${params.levelCode}`;
  const price = getAuthoritativeLevelPrice(params.levelCode);
  const existing = state.unlocks.get(key);
  const now = new Date().toISOString();

  if (params.action === "grant") {
    if (
      params.preserveActivePayment &&
      existing &&
      existing.revokedAt === null &&
      existing.unlockSource === "payment"
    ) {
      return existing;
    }
    const granted: LevelUnlockRecord = {
      id: existing?.id ?? `unlock_admin_${crypto.randomBytes(4).toString("hex")}`,
      userId: params.targetUserId,
      levelId: price.levelId ?? `level_${params.levelCode.toLowerCase()}`,
      levelCode: params.levelCode,
      unlockSource: "admin_grant",
      orderId: existing?.orderId ?? null,
      unlockedAt: now,
      revokedAt: null,
    };
    state.unlocks.set(key, granted);
    return granted;
  }

  if (!existing) {
    return null;
  }

  const revoked: LevelUnlockRecord = {
    ...existing,
    revokedAt: now,
  };
  state.unlocks.set(key, revoked);
  return revoked;
}

export function adminSyncSandboxAdminRoleUnlocks(params: {
  targetUserId: string;
  grantAll: boolean;
}): void {
  const state = getSandboxState();
  const now = new Date().toISOString();
  for (const levelCode of ALL_LEVEL_CODES) {
    const key = `${params.targetUserId}:${levelCode}`;
    const existing = state.unlocks.get(key);
    if (params.grantAll) {
      if (!existing || existing.revokedAt !== null) {
        adminSetSandboxLevelUnlock({
          targetUserId: params.targetUserId,
          levelCode,
          action: "grant",
          preserveActivePayment: true,
        });
      }
    } else if (
      existing &&
      existing.revokedAt === null &&
      existing.unlockSource === "admin_grant"
    ) {
      state.unlocks.set(key, {
        ...existing,
        revokedAt: now,
      });
    }
  }
}

export function adminProcessSandboxRefund(params: {
  orderId: string;
  reason: string;
}): {
  order: OrderRecord;
  payment: PaymentRecord | null;
  refund: SandboxRefundRow;
} {
  const state = getSandboxState();
  const order = state.orders.get(params.orderId);
  if (!order) {
    throw new PaymentValidationError("Order not found in sandbox ledger.");
  }
  if (order.status === "refunded") {
    throw new PaymentValidationError("Order has already been refunded.");
  }
  if (order.status !== "paid") {
    throw new PaymentValidationError(
      `Only paid orders can be refunded (current status: ${order.status}).`
    );
  }

  const now = new Date().toISOString();
  let updatedPayment: PaymentRecord | null = null;
  for (const p of state.payments.values()) {
    if (p.orderId === order.id && p.status !== "failed") {
      updatedPayment = { ...p, status: "refunded", updatedAt: now };
      state.payments.set(p.id, updatedPayment);
      break;
    }
  }

  const updatedOrder: OrderRecord = {
    ...order,
    status: "refunded",
    updatedAt: now,
  };
  state.orders.set(order.id, updatedOrder);

  const refundId = `rfnd_admin_${crypto.randomBytes(5).toString("hex")}`;
  const refund: SandboxRefundRow = {
    id: crypto.randomUUID(),
    paymentId: updatedPayment?.id ?? "",
    orderId: order.id,
    userId: order.userId,
    razorpayRefundId: refundId,
    amountPaise: order.totalAmountPaise,
    reason: params.reason,
    status: "processed",
    processedAt: now,
  };
  state.refunds.set(refundId, refund);

  for (const [unlockKey, existingUnlock] of state.unlocks.entries()) {
    if (
      existingUnlock.userId === order.userId &&
      (existingUnlock.orderId === order.id ||
        (order.levelCode !== "ALL" &&
          existingUnlock.levelCode === order.levelCode))
    ) {
      state.unlocks.set(unlockKey, {
        ...existingUnlock,
        revokedAt: now,
      });
    }
  }

  return {
    order: updatedOrder,
    payment: updatedPayment,
    refund,
  };
}
