import { z } from "zod";

export const levelCodeSchema = z.enum(["L1", "L2", "L3", "L4", "L5"]);
export const checkoutSelectionSchema = z.enum(["L1", "L2", "L3", "L4", "L5", "ALL"]);

export const gstinRegex =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const createOrderInputSchema = z.object({
  levelCode: checkoutSelectionSchema,
  billingName: z
    .string()
    .trim()
    .min(2, "Billing name must be at least 2 characters.")
    .max(120, "Billing name must be 120 characters or fewer.")
    .optional(),
  billingState: z
    .string()
    .trim()
    .max(80, "State/UT name must be 80 characters or fewer.")
    .optional(),
  buyerGstin: z
    .string()
    .trim()
    .transform((val) => val.toUpperCase())
    .refine(
      (val) => val === "" || gstinRegex.test(val),
      "Enter a valid 15-character Indian GSTIN or leave blank."
    )
    .optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderInputSchema>;

export const verifyPaymentInputSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required."),
  razorpayOrderId: z
    .string()
    .trim()
    .min(5, "Valid Razorpay order ID is required."),
  razorpayPaymentId: z
    .string()
    .trim()
    .min(5, "Valid Razorpay payment ID is required."),
  razorpaySignature: z
    .string()
    .trim()
    .regex(
      /^[0-9a-f]{64}$/i,
      "Razorpay HMAC-SHA256 signature must be a 64-character hex string."
    ),
  method: z.string().trim().max(40).optional(),
});

export type VerifyPaymentInput = z.infer<typeof verifyPaymentInputSchema>;

export const sandboxCompleteInputSchema = z.object({
  orderId: z.string().trim().min(1, "Order ID is required."),
  outcome: z.enum(["success", "tampered_signature", "failed"]),
  method: z.enum(["upi", "card", "netbanking", "wallet"]).default("upi"),
});

export type SandboxCompleteInput = z.infer<typeof sandboxCompleteInputSchema>;

export const razorpayWebhookPayloadSchema = z.object({
  event: z.string().min(1, "Webhook event name is required."),
  account_id: z.string().optional(),
  created_at: z.number().optional(),
  payload: z
    .object({
      payment: z
        .object({
          entity: z
            .object({
              id: z.string().min(1),
              order_id: z.string().min(1),
              amount: z.number().nonnegative(),
              currency: z.string().min(1),
              status: z.string().min(1),
              method: z.string().nullable().optional(),
            })
            .passthrough(),
        })
        .optional(),
      refund: z
        .object({
          entity: z
            .object({
              id: z.string().min(1),
              payment_id: z.string().min(1),
              amount: z.number().nonnegative(),
              status: z.string().min(1),
            })
            .passthrough(),
        })
        .optional(),
    })
    .passthrough(),
});

export type RazorpayWebhookPayload = z.infer<
  typeof razorpayWebhookPayloadSchema
>;
