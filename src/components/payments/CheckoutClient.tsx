"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Lock,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Unlock,
} from "lucide-react";
import { FULL_PACKAGE_CATALOG, LEVELS_CATALOG } from "@/data/catalog";
import type { LevelRoomId } from "@/data/hospital-layout";
import type {
  CheckoutLevelCode,
  OrderRecord,
  PaymentActor,
} from "@/lib/payments/types";
import { gstinRegex } from "@/lib/validators/payments";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  RAZORPAY_PAYMENT_BUTTON_ID,
  RazorpayPaymentButton,
} from "@/components/payments/RazorpayPaymentButton";

interface CheckoutClientProps {
  initialLevelCode: CheckoutLevelCode;
  initialUnlockedLevels: LevelRoomId[];
  actor: PaymentActor;
  isSandboxMode: boolean;
  supplierName: string;
  supplierGstin: string;
  sacCode: string;
}

interface RazorpayOrderResponse {
  order: OrderRecord;
  razorpay: {
    keyId: string;
    orderId: string;
    amountPaise: number;
    currency: "INR";
    name: string;
    description: string;
    prefill: {
      name: string;
      email: string;
    };
    mode: "live" | "sandbox";
  };
}

interface RazorpayWindowHandlerPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutInstance {
  open: () => void;
  on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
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
      handler: (response: RazorpayWindowHandlerPayload) => void;
    }) => RazorpayCheckoutInstance;
  }
}

async function ensureRazorpayScriptLoaded(): Promise<boolean> {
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

type SandboxMethod = "upi" | "card" | "netbanking" | "wallet";

export function CheckoutClient({
  initialLevelCode,
  initialUnlockedLevels,
  actor,
  isSandboxMode,
  supplierName,
  supplierGstin,
  sacCode,
}: CheckoutClientProps) {
  const [selectedLevelCode, setSelectedLevelCode] =
    React.useState<CheckoutLevelCode>(initialLevelCode);
  const [unlockedLevels, setUnlockedLevels] = React.useState<LevelRoomId[]>(
    initialUnlockedLevels
  );

  const [billingName, setBillingName] = React.useState(actor.fullName);
  const [billingState, setBillingState] = React.useState(
    actor.state || "Karnataka"
  );
  const [buyerGstin, setBuyerGstin] = React.useState("");

  const [isCreatingOrder, setIsCreatingOrder] = React.useState(false);
  const [isProcessingModal, setIsProcessingModal] = React.useState(false);
  const [activeOrderData, setActiveOrderData] =
    React.useState<RazorpayOrderResponse | null>(null);
  const [sandboxModalOpen, setSandboxModalOpen] = React.useState(false);
  const [sandboxMethod, setSandboxMethod] =
    React.useState<SandboxMethod>("upi");

  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [verifiedResult, setVerifiedResult] = React.useState<{
    orderId: string;
    levelCode: CheckoutLevelCode;
    receiptNumber: string;
    receiptUrl: string;
    paymentId: string;
  } | null>(null);

  const allLevelsUnlocked = (["L1", "L2", "L3", "L4", "L5"] as const).every(
    (code) => unlockedLevels.includes(code)
  );

  const selectedLevel =
    selectedLevelCode === "ALL"
      ? {
          code: "ALL" as const,
          title: FULL_PACKAGE_CATALOG.title,
          roomName: FULL_PACKAGE_CATALOG.roomName,
          accentHex: FULL_PACKAGE_CATALOG.accentHex,
          price: FULL_PACKAGE_CATALOG.price,
          stationSummary:
            "All 50 Deterministic Assessment Stations (Levels 1–5 Complete Package)",
        }
      : (() => {
          const found =
            LEVELS_CATALOG.find((lvl) => lvl.code === selectedLevelCode) ??
            LEVELS_CATALOG[0];
          return {
            ...found,
            stationSummary: `${found.roomName} · 10 Deterministic Assessment Stations`,
          };
        })();

  const isSelectedUnlocked =
    selectedLevel.code === "ALL"
      ? allLevelsUnlocked
      : unlockedLevels.includes(selectedLevel.code);

  const verifyWithServer = async (params: {
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    method?: string;
  }) => {
    const res = await fetch("/api/payments/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });

    const data = (await res.json()) as {
      verified?: boolean;
      error?: string;
      message?: string;
      order?: OrderRecord;
      payment?: { razorpayPaymentId: string };
      unlock?: { levelCode: LevelRoomId };
      unlockedLevels?: LevelRoomId[];
      receiptUrl?: string;
    };

    if (!res.ok || !data.verified || !data.order) {
      throw new Error(
        data.message ||
          "HMAC-SHA256 signature verification failed. Level remains locked."
      );
    }

    const unlockedCode = data.order.levelCode;
    const newlyUnlocked: LevelRoomId[] =
      data.unlockedLevels ??
      (unlockedCode === "ALL"
        ? ["L1", "L2", "L3", "L4", "L5"]
        : [data.unlock?.levelCode ?? unlockedCode]);
    setUnlockedLevels((prev) =>
      Array.from(new Set([...prev, ...newlyUnlocked]))
    );
    setVerifiedResult({
      orderId: data.order.id,
      levelCode: unlockedCode,
      receiptNumber: data.order.receiptNumber,
      receiptUrl: data.receiptUrl ?? `/payments/receipt/${data.order.id}`,
      paymentId: data.payment?.razorpayPaymentId ?? params.razorpayPaymentId,
    });
    setSandboxModalOpen(false);
    setActiveOrderData(null);
  };

  const handleStartCheckout = async () => {
    setErrorMessage(null);
    setVerifiedResult(null);

    const normalizedGstin = buyerGstin.trim().toUpperCase();
    if (normalizedGstin.length > 0 && !gstinRegex.test(normalizedGstin)) {
      setErrorMessage(
        "Enter a valid 15-character Indian GSTIN or leave the optional GSTIN field blank."
      );
      return;
    }

    setIsCreatingOrder(true);
    try {
      const res = await fetch("/api/payments/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          levelCode: selectedLevel.code,
          billingName: billingName.trim() || actor.fullName,
          billingState: billingState.trim() || "India",
          buyerGstin: normalizedGstin,
        }),
      });

      const payload = (await res.json()) as Partial<RazorpayOrderResponse> & {
        error?: string;
        message?: string;
      };

      if (!res.ok || !payload.order || !payload.razorpay) {
        setErrorMessage(
          payload.message || "Unable to create Razorpay checkout order."
        );
        return;
      }

      const created: RazorpayOrderResponse = {
        order: payload.order,
        razorpay: payload.razorpay,
      };
      setActiveOrderData(created);

      if (created.razorpay.mode === "sandbox") {
        setSandboxModalOpen(true);
        return;
      }

      const loaded = await ensureRazorpayScriptLoaded();
      if (!loaded || !window.Razorpay) {
        setErrorMessage(
          "Could not load Razorpay Checkout SDK. Check network connectivity and retry."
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
        theme: { color: "#7A1C24" },
        handler: async (response) => {
          try {
            await verifyWithServer({
              orderId: created.order.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
          } catch (err) {
            setErrorMessage(
              err instanceof Error ? err.message : "Payment verification failed."
            );
          }
        },
      });
      rzp.on("payment.failed", (evt) => {
        setErrorMessage(
          evt.error?.description ||
            "Razorpay payment did not complete. Level remains locked."
        );
      });
      rzp.open();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Checkout initialization error."
      );
    } finally {
      setIsCreatingOrder(false);
    }
  };

  const handleSandboxOutcome = async (
    outcome: "success" | "tampered_signature" | "failed"
  ) => {
    if (!activeOrderData) return;
    setIsProcessingModal(true);
    setErrorMessage(null);

    try {
      const simRes = await fetch("/api/payments/sandbox/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: activeOrderData.order.id,
          outcome,
          method: sandboxMethod,
        }),
      });

      const simData = (await simRes.json()) as {
        outcome?: string;
        orderId?: string;
        razorpayOrderId?: string;
        razorpayPaymentId?: string;
        razorpaySignature?: string;
        method?: string;
        message?: string;
      };

      if (!simRes.ok) {
        throw new Error(simData.message || "Sandbox simulation failed.");
      }

      if (outcome === "failed") {
        setSandboxModalOpen(false);
        setActiveOrderData(null);
        setErrorMessage(
          `Simulated payment failed for ${activeOrderData.order.receiptNumber}. Level ${activeOrderData.order.levelCode} remains locked.`
        );
        return;
      }

      await verifyWithServer({
        orderId: simData.orderId!,
        razorpayOrderId: simData.razorpayOrderId!,
        razorpayPaymentId: simData.razorpayPaymentId!,
        razorpaySignature: simData.razorpaySignature!,
        method: simData.method,
      });
    } catch (err) {
      setSandboxModalOpen(false);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Payment verification rejected by server."
      );
    } finally {
      setIsProcessingModal(false);
    }
  };

  return (
    <section className="bg-[var(--brand-grey)]/55 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
        {/* Header Banner */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="maroonSoft">INR Pay-Per-Level Checkout</Badge>
              {isSandboxMode ? (
                <Badge
                  variant="outline"
                  className="border-amber-300 bg-amber-50 text-amber-900"
                >
                  Razorpay Sandbox Mode Active
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="border-emerald-300 bg-emerald-50 text-emerald-900"
                >
                  Live Razorpay Checkout
                </Badge>
              )}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-3xl">
              Unlock Digital Hospital Wing (INR + 18% GST)
            </h1>
            <p className="text-sm text-slate-600">
              One-time per-level unlock with server-side order pricing, HMAC-SHA256
              signature verification, and itemized Indian GST receipts. No
              subscriptions.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild className="shrink-0">
            <Link href="/payments">
              <Receipt className="h-4 w-4" />
              Payment History
            </Link>
          </Button>
        </div>

        {/* Verified Success Banner */}
        {verifiedResult ? (
          <Alert
            variant="success"
            data-testid="checkout-verified-banner"
            className="border-2 border-[#86C232] bg-[#1E2B18] text-[#ECFCCB]"
          >
            <CheckCircle2 className="h-5 w-5 text-[#86C232]" />
            <AlertTitle className="text-base font-bold text-[#FFFFFF]">
              {verifiedResult.levelCode === "ALL"
                ? "Payment Verified & All 5 Levels Unlocked!"
                : `Payment Verified & ${verifiedResult.levelCode} Unlocked!`}
            </AlertTitle>
            <AlertDescription className="mt-2 space-y-3 text-[#E6E9EB]">
              <p>
                HMAC-SHA256 payment verification succeeded for receipt{" "}
                <strong className="font-mono text-[#FFFFFF]">{verifiedResult.receiptNumber}</strong>{" "}
                (Payment ID:{" "}
                <code className="rounded border border-[#61892F] bg-[#14171A] px-1.5 py-0.5 text-xs text-[#BEF264]">
                  {verifiedResult.paymentId}
                </code>
                ).{" "}
                {verifiedResult.levelCode === "ALL" ? (
                  <>
                    All <strong>50 deterministic stations across Levels 1–5</strong>{" "}
                    are now unlocked.
                  </>
                ) : (
                  <>
                    All 10 deterministic stations in{" "}
                    <strong>{verifiedResult.levelCode}</strong> are now unlocked.
                  </>
                )}
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Button asChild size="sm">
                  <Link href={verifiedResult.receiptUrl}>
                    <Receipt className="h-4 w-4" />
                    View GST Receipt
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link href="/hospital">
                    Enter Unlocked Wing in 3D Hospital
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        ) : null}

        {/* Error Alert */}
        {errorMessage ? (
          <Alert
            variant="destructive"
            data-testid="checkout-error-banner"
            className="border-rose-400/70 bg-[#3B1D24] text-rose-100"
          >
            <AlertTriangle className="h-4 w-4 text-rose-300" />
            <AlertTitle className="font-bold text-[#FFFFFF]">Checkout Verification Notice</AlertTitle>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        ) : null}

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Column: Level Selection & Billing Details */}
          <div className="space-y-6 lg:col-span-7">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  1. Select AI-Ready Medico 2030 Level or Full Package
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  {LEVELS_CATALOG.map((lvl) => {
                    const unlocked = unlockedLevels.includes(lvl.code);
                    const active = selectedLevel.code === lvl.code;
                    return (
                      <button
                        key={lvl.code}
                        type="button"
                        onClick={() => {
                          setSelectedLevelCode(lvl.code);
                          setErrorMessage(null);
                        }}
                        aria-pressed={active}
                        className={`flex flex-col justify-between gap-2 rounded-xl border p-3.5 text-left transition-all ${
                          active
                            ? "border-2 border-[#86C232] bg-[#26321D] text-white shadow-2xs"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-[11px] font-extrabold text-white"
                            style={{ backgroundColor: lvl.accentHex }}
                          >
                            {lvl.code} · {lvl.title}
                          </span>
                          {unlocked ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#86C232]">
                              <Unlock className="h-3.5 w-3.5" />
                              Unlocked
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-500">
                              <Lock className="h-3.5 w-3.5" />
                              Locked
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-bold">
                          {lvl.roomName}
                        </p>
                        <div className="flex items-baseline justify-between text-xs opacity-90">
                          <span>
                            {lvl.price.formattedBase} + {lvl.price.formattedGst} GST
                          </span>
                          <span className="text-sm font-extrabold text-[#86C232]">
                            {lvl.price.formattedTotal}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Full 5-Level One-Time Package Option */}
                <button
                  type="button"
                  data-testid="checkout-select-all-package"
                  onClick={() => {
                    setSelectedLevelCode("ALL");
                    setErrorMessage(null);
                  }}
                  aria-pressed={selectedLevel.code === "ALL"}
                  className={`flex w-full flex-col justify-between gap-2 rounded-xl border p-4 text-left transition-all sm:flex-row sm:items-center ${
                    selectedLevel.code === "ALL"
                      ? "border-2 border-[#86C232] bg-[#26321D] text-white shadow-2xs"
                      : "border-[#61892F] bg-[#1B1E21] text-white hover:border-[#86C232]"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#61892F] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                        {FULL_PACKAGE_CATALOG.title}
                      </span>
                      {allLevelsUnlocked ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#86C232]">
                          <Unlock className="h-3.5 w-3.5" />
                          All 5 Unlocked
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-[#86C232]">
                          One-Time Full Package
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-bold text-[#FFFFFF]">
                      {FULL_PACKAGE_CATALOG.roomName}
                    </p>
                    <p className="text-[11px] text-[#D4D7D9]">
                      {FULL_PACKAGE_CATALOG.price.formattedBase} +{" "}
                      {FULL_PACKAGE_CATALOG.price.formattedGst} GST &middot; No
                      subscriptions
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-lg font-extrabold text-[#86C232]">
                      {FULL_PACKAGE_CATALOG.price.formattedTotal}
                    </p>
                    <p className="text-[11px] text-[#D4D7D9]">
                      Unlock Entire Package
                    </p>
                  </div>
                </button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">
                  2. Billing &amp; GST Receipt Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="billing-name">Learner Name on Receipt</Label>
                    <Input
                      id="billing-name"
                      value={billingName}
                      onChange={(e) => setBillingName(e.target.value)}
                      placeholder="Full legal name"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="billing-state">State / Union Territory</Label>
                    <Input
                      id="billing-state"
                      value={billingState}
                      onChange={(e) => setBillingState(e.target.value)}
                      placeholder="e.g. Karnataka"
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="buyer-gstin">
                    Buyer GSTIN (Optional · For Institutional Input Credit)
                  </Label>
                  <Input
                    id="buyer-gstin"
                    value={buyerGstin}
                    onChange={(e) => setBuyerGstin(e.target.value.toUpperCase())}
                    placeholder="15-character GSTIN (leave blank for B2C individual)"
                    maxLength={15}
                  />
                </div>
                <p className="text-xs text-slate-500">
                  Account Email: <strong>{actor.email}</strong>
                  {actor.institutionName ? ` · ${actor.institutionName}` : ""}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Authoritative Itemized GST Summary */}
          <div className="space-y-4 lg:col-span-5">
            <Card className="overflow-hidden border-2 border-slate-200">
              <div
                className="h-2.5 w-full"
                style={{ backgroundColor: selectedLevel.accentHex }}
              />
              <CardHeader className="border-b border-slate-100 pb-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline">SAC {sacCode}</Badge>
                  <Badge variant="maroonSoft">Zero Subscription</Badge>
                </div>
                <CardTitle className="pt-2 text-lg">
                  {selectedLevel.code === "ALL"
                    ? selectedLevel.title
                    : `${selectedLevel.code}: ${selectedLevel.title}`}
                </CardTitle>
                <p className="text-xs text-slate-600">
                  {selectedLevel.stationSummary}
                </p>
              </CardHeader>
              <CardContent className="space-y-4 pt-5">
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>
                      {selectedLevel.code === "ALL"
                        ? "Full 5-Level Package Fee (INR)"
                        : "Level Unlock Base Fee (INR)"}
                    </span>
                    <span
                      data-testid="checkout-base-inr"
                      className="font-bold text-[var(--brand-slate)]"
                    >
                      {selectedLevel.price.formattedBase}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>GST @ 18% (CGST 9% + SGST 9% / IGST)</span>
                    <span
                      data-testid="checkout-gst-inr"
                      className="font-semibold text-[var(--brand-slate)]"
                    >
                      {selectedLevel.price.formattedGst}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-[var(--brand-slate)]">
                    <span>Total Payable</span>
                    <span
                      data-testid="checkout-total-inr"
                      className="text-xl text-[var(--brand-maroon)]"
                    >
                      {selectedLevel.price.formattedTotal}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-[var(--brand-grey)]/75 p-3 text-xs text-slate-600 space-y-1">
                  <p>
                    <strong>Supplier:</strong> {supplierName}
                  </p>
                  <p>
                    <strong>Supplier GSTIN:</strong> {supplierGstin}
                  </p>
                  <p className="flex items-center gap-1.5 pt-1 text-emerald-800 font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    Server-computed price &amp; HMAC-SHA256 verified unlock
                  </p>
                </div>

                {isSelectedUnlocked ? (
                  <div className="space-y-2.5">
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
                      <Unlock className="mr-1.5 inline h-4 w-4 text-emerald-700" />
                      {selectedLevel.code === "ALL"
                        ? "All 5 AI-Ready Medico 2030 levels are already unlocked on your account!"
                        : `${selectedLevel.code} is already unlocked on your account!`}
                    </div>
                    <Button asChild className="w-full">
                      <Link href="/hospital">
                        Enter {selectedLevel.roomName}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <Button
                      type="button"
                      size="lg"
                      className="w-full"
                      disabled={isCreatingOrder}
                      onClick={handleStartCheckout}
                    >
                      <CreditCard className="h-4 w-4" />
                      {isCreatingOrder
                        ? "Creating Authoritative Order..."
                        : `Pay ${selectedLevel.price.formattedTotal} via Razorpay`}
                    </Button>

                    <div
                      data-testid="razorpay-quick-pay-section"
                      className="space-y-2 rounded-xl border border-slate-200 bg-[var(--brand-grey)]/60 p-3.5 text-center"
                    >
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <span className="text-[11px] font-bold tracking-wide text-[var(--brand-slate)] uppercase">
                          Quick Pay via Razorpay Button
                        </span>
                        <Badge
                          variant="outline"
                          data-testid="razorpay-quick-pay-rate"
                          className="border-slate-300 bg-white text-[11px] font-bold text-[var(--brand-maroon)]"
                        >
                          {selectedLevel.code === "ALL"
                            ? "All 5 Levels Package"
                            : selectedLevel.code}{" "}
                          &middot; {selectedLevel.price.formattedTotal}
                        </Badge>
                      </div>
                      <RazorpayPaymentButton
                        amountRupees={selectedLevel.price.totalRupees}
                        levelCode={selectedLevel.code}
                        levelTitle={selectedLevel.title}
                        prefillName={billingName.trim() || actor.fullName}
                        prefillEmail={actor.email}
                      />
                      <p className="text-[11px] leading-snug text-slate-500">
                        Standard Checkout above unlocks levels instantly with an
                        itemized GST receipt; Quick Pay Button opens Razorpay
                        button{" "}
                        <code className="font-mono text-[10px]">
                          {RAZORPAY_PAYMENT_BUTTON_ID}
                        </code>{" "}
                        pre-configured for the selected level rate.
                      </p>
                    </div>
                  </div>
                )}

                <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-500">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  Educational AI literacy assessment unlock only — not a medical
                  license or clinical competency fee.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        <NonClinicalNotice />
      </div>

      {/* Razorpay Sandbox Simulator Modal */}
      <Dialog open={sandboxModalOpen} onOpenChange={setSandboxModalOpen}>
        <DialogContent className="max-w-md">
          {activeOrderData ? (
            <div className="space-y-4">
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <Badge variant="maroonSoft" className="gap-1">
                    <Sparkles className="h-3 w-3" />
                    Razorpay Sandbox Simulator
                  </Badge>
                </div>
                <DialogTitle className="pt-1">
                  {activeOrderData.razorpay.description}
                </DialogTitle>
                <DialogDescription>
                  Order{" "}
                  <code className="font-mono text-xs">
                    {activeOrderData.razorpay.orderId}
                  </code>{" "}
                  · Receipt{" "}
                  <strong className="font-mono text-xs">
                    {activeOrderData.order.receiptNumber}
                  </strong>
                </DialogDescription>
              </DialogHeader>

              <div className="rounded-xl border border-slate-200 bg-[var(--brand-grey)] p-3.5 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-600">Amount Payable</span>
                  <span className="text-base font-extrabold text-[var(--brand-maroon)]">
                    ₹{(activeOrderData.order.totalAmountPaise / 100).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>Prefill Learner</span>
                  <span>{activeOrderData.razorpay.prefill.email}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-wide text-slate-500">
                  Simulated Payment Method
                </Label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(["upi", "card", "netbanking", "wallet"] as const).map(
                    (method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setSandboxMethod(method)}
                        aria-pressed={sandboxMethod === method}
                        className={`rounded-lg border px-2 py-1.5 text-xs font-bold uppercase transition-colors ${
                          sandboxMethod === method
                            ? "border-[var(--brand-maroon)] bg-[var(--brand-maroon)] text-white"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {method}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-200 pt-3">
                <Button
                  type="button"
                  className="w-full"
                  disabled={isProcessingModal}
                  onClick={() => handleSandboxOutcome("success")}
                >
                  <ShieldCheck className="h-4 w-4" />
                  {isProcessingModal
                    ? "Verifying Signature..."
                    : "Complete Verified Test Payment (Valid HMAC-SHA256)"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full border-amber-400/60 bg-[#2B2418] text-amber-100 hover:bg-[#3A301C] hover:text-white"
                  disabled={isProcessingModal}
                  onClick={() => handleSandboxOutcome("tampered_signature")}
                >
                  <AlertTriangle className="h-4 w-4 text-amber-300" />
                  Test Tampered Signature (Expect Rejection)
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="w-full text-rose-300 hover:bg-[#3B1D24] hover:text-rose-100"
                  disabled={isProcessingModal}
                  onClick={() => handleSandboxOutcome("failed")}
                >
                  Simulate Failed Payment
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
