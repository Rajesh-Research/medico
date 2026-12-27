"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Download,
  Lock,
  Receipt,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type {
  PromptCourseCheckoutCode,
  PromptCourseLevel,
  PromptCoursePackage,
} from "@/data/courses/prompt-engineering";
import { gstinRegex } from "@/lib/validators/payments";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CourseOrderApiResponse {
  order: {
    id: string;
    levelCode: PromptCourseCheckoutCode;
    receiptNumber: string;
    baseAmountPaise: number;
    gstAmountPaise: number;
    totalAmountPaise: number;
  };
  razorpay: {
    keyId: string;
    orderId: string;
    amountPaise: number;
    currency: "INR";
    name: string;
    description: string;
    prefill: { name: string; email: string };
    mode: "live" | "sandbox";
  };
}

interface RazorpaySuccessPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: string,
    cb: (res: { error?: { description?: string } }) => void
  ) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: {
      key: string;
      amount: number;
      currency: string;
      name: string;
      description: string;
      order_id: string;
      prefill: { name: string; email: string };
      theme: { color: string };
      handler: (response: RazorpaySuccessPayload) => void;
    }) => RazorpayInstance;
  }
}

async function ensureRazorpayLoaded(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (window.Razorpay) return true;
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

interface CourseCheckoutModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  level: PromptCourseLevel | PromptCoursePackage | null;
  actor: {
    fullName: string;
    email: string;
    state: string;
  } | null;
  isSandboxMode: boolean;
  returnPath: string;
  onUnlocked: (levelCode: PromptCourseCheckoutCode, receiptUrl: string) => void;
}

export function CourseCheckoutModal({
  open,
  onOpenChange,
  level,
  actor,
  isSandboxMode,
  returnPath,
  onUnlocked,
}: CourseCheckoutModalProps) {
  const [billingName, setBillingName] = React.useState(actor?.fullName ?? "");
  const [billingState, setBillingState] = React.useState(
    actor?.state || "Karnataka"
  );
  const [buyerGstin, setBuyerGstin] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [sandboxOrder, setSandboxOrder] =
    React.useState<CourseOrderApiResponse | null>(null);
  const [verifiedReceiptUrl, setVerifiedReceiptUrl] = React.useState<
    string | null
  >(null);

  React.useEffect(() => {
    if (open) {
      setErrorMsg(null);
      setSandboxOrder(null);
      setVerifiedReceiptUrl(null);
      if (actor) {
        setBillingName(actor.fullName);
        setBillingState(actor.state || "Karnataka");
      }
    }
  }, [open, actor, level?.code]);

  if (!level || !level.price) {
    return null;
  }

  const isAllPackage = level.code === "ALL";
  const unlockedPdfUrl = isAllPackage
    ? "/api/courses/prompt-engineering/PE4/pdf?download=1"
    : level.code === "PE1"
      ? "/api/courses/prompt-engineering/PE1/pdf?module=2&download=1"
      : `/api/courses/prompt-engineering/${level.code}/pdf?download=1`;

  const verifyPayment = async (payload: {
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    method?: string;
  }) => {
    const res = await fetch(
      "/api/courses/prompt-engineering/checkout/verify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const data = (await res.json()) as {
      verified?: boolean;
      message?: string;
      receiptUrl?: string;
      unlockedLevel?: PromptCourseCheckoutCode;
    };
    if (!res.ok || !data.verified) {
      throw new Error(
        data.message ||
          "Payment signature verification failed. Level remains locked."
      );
    }
    const receipt = data.receiptUrl ?? `/courses/prompt-engineering/receipt/${payload.orderId}`;
    setVerifiedReceiptUrl(receipt);
    setSandboxOrder(null);
    onUnlocked(level.code, receipt);
  };

  const handlePay = async () => {
    setErrorMsg(null);
    const cleanGstin = buyerGstin.trim().toUpperCase();
    if (cleanGstin && !gstinRegex.test(cleanGstin)) {
      setErrorMsg(
        "Enter a valid 15-character Indian GSTIN or leave the field blank."
      );
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(
        "/api/courses/prompt-engineering/checkout/order",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            levelCode: level.code,
            billingName: billingName.trim() || actor?.fullName || "Learner",
            billingState: billingState.trim() || "India",
            buyerGstin: cleanGstin,
          }),
        }
      );

      const data = (await res.json()) as Partial<CourseOrderApiResponse> & {
        error?: string;
        message?: string;
      };

      if (!res.ok || !data.order || !data.razorpay) {
        setErrorMsg(data.message || "Unable to create Razorpay order.");
        return;
      }

      const created: CourseOrderApiResponse = {
        order: data.order,
        razorpay: data.razorpay,
      };

      if (created.razorpay.mode === "sandbox") {
        setSandboxOrder(created);
        return;
      }

      const loaded = await ensureRazorpayLoaded();
      if (!loaded || !window.Razorpay) {
        setErrorMsg(
          "Could not load Razorpay Checkout SDK. Check your connection and retry."
        );
        return;
      }

      const rzp = new window.Razorpay({
        key: created.razorpay.keyId,
        amount: created.razorpay.amountPaise,
        currency: created.razorpay.currency,
        name: created.razorpay.name,
        description: created.razorpay.description,
        order_id: created.razorpay.orderId,
        prefill: created.razorpay.prefill,
        theme: { color: level.accentHex },
        handler: async (response) => {
          try {
            await verifyPayment({
              orderId: created.order.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
          } catch (err) {
            setErrorMsg(
              err instanceof Error
                ? err.message
                : "Payment signature verification failed."
            );
          }
        },
      });
      rzp.on("payment.failed", (evt) => {
        setErrorMsg(
          evt.error?.description ||
            "Razorpay payment did not complete. Level remains locked."
        );
      });
      rzp.open();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to initialize checkout."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSandboxOutcome = async (
    outcome: "success" | "tampered_signature" | "failed"
  ) => {
    if (!sandboxOrder) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      const simRes = await fetch(
        "/api/courses/prompt-engineering/checkout/sandbox",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: sandboxOrder.order.id,
            outcome,
            method: "upi",
          }),
        }
      );
      const sim = (await simRes.json()) as {
        orderId?: string;
        razorpayOrderId?: string;
        razorpayPaymentId?: string;
        razorpaySignature?: string;
        method?: string;
        message?: string;
      };
      if (!simRes.ok) {
        throw new Error(sim.message || "Sandbox simulation failed.");
      }
      if (outcome === "failed") {
        setSandboxOrder(null);
        setErrorMsg(
          `Simulated payment failed for ${sandboxOrder.order.receiptNumber}. ${level.title} remains locked.`
        );
        return;
      }
      await verifyPayment({
        orderId: sim.orderId!,
        razorpayOrderId: sim.razorpayOrderId!,
        razorpayPaymentId: sim.razorpayPaymentId!,
        razorpaySignature: sim.razorpaySignature!,
        method: sim.method,
      });
    } catch (err) {
      setSandboxOrder(null);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Payment signature verification rejected."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-testid="course-checkout-modal"
        className="max-w-lg border-[#474B4F] bg-[#1B1E21] text-[#FFFFFF]"
      >
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
              style={{ backgroundColor: level.accentHex }}
            >
              {isAllPackage
                ? `ALL LEVELS · ₹${level.priceRupees} PACKAGE`
                : `${level.code} · ONE-TIME UNLOCK`}
            </span>
            {isSandboxMode ? (
              <span className="rounded-full border border-amber-400/50 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-200">
                Razorpay Sandbox Mode
              </span>
            ) : (
              <span className="rounded-full border border-[#61892F] bg-[#26321D] px-2.5 py-0.5 text-[10px] font-bold text-[#BEF264]">
                Live Razorpay Keys
              </span>
            )}
          </div>
          <DialogTitle className="pt-1 text-xl font-bold text-[#FFFFFF]">
            Unlock {level.checkoutTitle}
          </DialogTitle>
          <DialogDescription className="text-xs text-[#D4D7D9]">
            {isAllPackage
              ? `One-time ₹${level.priceRupees} payment via AVEERANEX Razorpay (incl. 18% GST — save ₹147 vs ₹946 separate). Unlocks all 4 levels (PE1 Mod 2, PE2, PE3 & PE4), 6 modules, 150 cases, 48 labs, Level 4 Stats & 20 Graphs, and every watermarked PDF workbook.`
              : level.code === "PE1"
                ? "One-time ₹49 payment via AVEERANEX Razorpay (incl. 18% GST). Module 1 stays free. This unlocks all 25 Module 2 cases, 8 labs, and the Module 2 PDF workbook."
                : `One-time payment via AVEERANEX Razorpay with itemized 18% GST tax receipt. Unlocks all ${level.caseCount} practice cases, ${level.labCount} labs, and direct watermarked PDF download.`}
          </DialogDescription>
        </DialogHeader>

        {!actor ? (
          <div className="space-y-4 rounded-xl border border-[#474B4F] bg-[#222629] p-5 text-center">
            <Lock className="mx-auto h-8 w-8 text-[#86C232]" />
            <p className="text-sm font-bold text-[#FFFFFF]">
              Sign in to unlock and save your course access
            </p>
            <p className="text-xs text-[#D4D7D9]">
              Your purchase and downloadable PDF workbook stay permanently
              linked to your AVEERANEX account. Level 1 Module 1 stays free for
              everyone.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5">
              <Button asChild>
                <Link href={`/login?next=${encodeURIComponent(returnPath)}`}>
                  Sign In to Unlock
                </Link>
              </Button>
              <Button variant="secondary" asChild>
                <Link href={`/register?next=${encodeURIComponent(returnPath)}`}>
                  Create Account
                </Link>
              </Button>
            </div>
          </div>
        ) : verifiedReceiptUrl ? (
          <div
            data-testid="course-checkout-verified"
            className="space-y-4 rounded-xl border border-[#86C232] bg-[#1E2B18] p-5"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#86C232]" />
              <div>
                <p className="text-sm font-bold text-[#FFFFFF]">
                  {isAllPackage
                    ? "Payment Verified & Entire Course (PE1–PE4) Unlocked!"
                    : `Payment Verified & ${level.checkoutTitle} Unlocked!`}
                </p>
                <p className="mt-1 text-xs text-[#D4D7D9]">
                  {isAllPackage
                    ? "All 4 levels, 6 modules, 150 cases, 48 labs, Level 4 Stats & 20 Graphs, and every Practice Workbook PDF are now unlocked."
                    : level.code === "PE1"
                      ? "Module 2 cases, labs, and your downloadable Module 2 Practice Workbook PDF are now unlocked."
                      : `HMAC-SHA256 verification succeeded. All ${level.caseCount} practice cases, ${level.labCount} labs, and your Practice Workbook PDF are ready.`}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {isAllPackage ? (
                <Button asChild size="sm" variant="secondary">
                  <Link href="/courses/prompt-engineering#levels">
                    Explore All 4 Levels
                  </Link>
                </Button>
              ) : null}
              <Button asChild size="sm">
                <a href={unlockedPdfUrl}>
                  <Download className="h-4 w-4" />
                  {isAllPackage
                    ? "Download Level 4 PDF"
                    : level.code === "PE1"
                      ? "Download Module 2 PDF"
                      : "Download Level PDF"}
                </a>
              </Button>
              <Button variant="secondary" size="sm" asChild>
                <Link href={verifiedReceiptUrl}>
                  <Receipt className="h-4 w-4" />
                  View GST Receipt
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
              >
                Continue to Studio
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Price Breakdown */}
            <div className="rounded-xl border border-[#474B4F] bg-[#222629] p-4 text-xs">
              <div className="flex items-center justify-between text-[#D4D7D9]">
                <span>Base Fee (SAC 999293)</span>
                <span className="font-semibold text-[#FFFFFF]">
                  {level.price.formattedBase}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[#D4D7D9]">
                <span>GST @ 18% (included in total)</span>
                <span className="font-semibold text-[#FFFFFF]">
                  {level.price.formattedGst}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-[#474B4F] pt-2.5 text-sm font-bold">
                <span className="text-[#FFFFFF]">Total Payable (One-Time)</span>
                <span className="text-lg text-[#BEF264]">
                  ₹{level.priceRupees}
                </span>
              </div>
            </div>

            {errorMsg ? (
              <div
                data-testid="course-checkout-error"
                className="flex items-start gap-2 rounded-lg border border-rose-400/60 bg-[#3B1D24] p-3 text-xs text-rose-100"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                <span>{errorMsg}</span>
              </div>
            ) : null}

            {sandboxOrder ? (
              <div className="space-y-3 rounded-xl border border-amber-400/50 bg-[#2A2417] p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
                  <Sparkles className="h-4 w-4" />
                  Sandbox Order Created: {sandboxOrder.order.receiptNumber}
                </p>
                <div className="flex flex-col gap-2">
                  <Button
                    type="button"
                    disabled={busy}
                    onClick={() => handleSandboxOutcome("success")}
                    className="w-full"
                  >
                    Complete Verified Test Payment (Valid HMAC-SHA256)
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={busy}
                    onClick={() => handleSandboxOutcome("tampered_signature")}
                    className="w-full"
                  >
                    Test Tampered Signature
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    onClick={() => handleSandboxOutcome("failed")}
                    className="w-full"
                  >
                    Simulate Payment Failure
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label htmlFor="course-billing-name" className="text-xs text-[#E6E9EB]">
                      Name on Receipt
                    </Label>
                    <Input
                      id="course-billing-name"
                      value={billingName}
                      onChange={(e) => setBillingName(e.target.value)}
                      className="border-[#474B4F] bg-[#14171A] text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="course-billing-state" className="text-xs text-[#E6E9EB]">
                      State / UT
                    </Label>
                    <Input
                      id="course-billing-state"
                      value={billingState}
                      onChange={(e) => setBillingState(e.target.value)}
                      className="border-[#474B4F] bg-[#14171A] text-white"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="course-buyer-gstin" className="text-xs text-[#E6E9EB]">
                    GSTIN (Optional)
                  </Label>
                  <Input
                    id="course-buyer-gstin"
                    value={buyerGstin}
                    onChange={(e) => setBuyerGstin(e.target.value.toUpperCase())}
                    placeholder="Leave blank for individual purchase"
                    maxLength={15}
                    className="border-[#474B4F] bg-[#14171A] text-white"
                  />
                </div>
                <Button
                  type="button"
                  size="lg"
                  disabled={busy}
                  onClick={handlePay}
                  className="w-full"
                >
                  <CreditCard className="h-4 w-4" />
                  {busy
                    ? "Initializing Razorpay..."
                    : `Pay ₹${level.priceRupees} via Razorpay`}
                </Button>
                <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#9FA3A6]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#86C232]" />
                  Server-verified HMAC-SHA256 unlock &middot; No subscription
                </p>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
