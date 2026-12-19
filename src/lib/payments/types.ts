import type { LevelRoomId } from "@/data/hospital-layout";

export type CheckoutLevelCode = LevelRoomId | "ALL";

export interface PaymentActor {
  userId: string;
  email: string;
  fullName: string;
  institutionName: string;
  state: string;
  isSandbox: boolean;
}

export interface ActiveLevelPrice {
  levelPriceId: string;
  levelId: string | null;
  levelCode: CheckoutLevelCode;
  levelNumber: 0 | 1 | 2 | 3 | 4 | 5;
  title: string;
  roomName: string;
  sku: string;
  currency: "INR";
  baseAmountPaise: number;
  gstRateBps: number;
  gstAmountPaise: number;
  totalAmountPaise: number;
  isBundle: boolean;
  unlockLevelCodes: LevelRoomId[];
}

export type OrderStatus =
  | "created"
  | "pending"
  | "paid"
  | "failed"
  | "refunded"
  | "cancelled";

export type PaymentStatus =
  | "initiated"
  | "authorized"
  | "captured"
  | "failed"
  | "refunded";

export interface OrderRecord {
  id: string;
  userId: string;
  levelPriceId: string;
  levelId: string | null;
  levelCode: CheckoutLevelCode;
  levelTitle: string;
  roomName: string;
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

export interface PaymentRecord {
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

export interface LevelUnlockRecord {
  id: string;
  userId: string;
  levelId: string;
  levelCode: LevelRoomId;
  unlockSource: "payment" | "admin_grant" | "scholarship";
  orderId: string | null;
  unlockedAt: string;
  revokedAt: string | null;
}

export interface OrderWithPayment {
  order: OrderRecord;
  payment: PaymentRecord | null;
  unlock: LevelUnlockRecord | null;
  unlocks?: LevelUnlockRecord[];
  buyerName: string;
  buyerEmail: string;
  buyerInstitution: string;
  buyerState: string;
  buyerGstin: string | null;
}

export interface WebhookProcessResult {
  received: true;
  event: string;
  eventId: string;
  idempotentReplay: boolean;
  status: string;
  orderId?: string;
  unlockedLevel?: CheckoutLevelCode;
  unlockedLevels?: LevelRoomId[];
  revokedLevel?: CheckoutLevelCode;
}
