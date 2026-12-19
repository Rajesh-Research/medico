import type { Metadata } from "next";
import { redirect } from "next/navigation";
import {
  getGstSupplierInfo,
  isPaymentSandboxMode,
} from "@/lib/payments/config";
import {
  getPaymentRepository,
  resolveCurrentPaymentActor,
} from "@/lib/payments/store";
import type { CheckoutLevelCode } from "@/lib/payments/types";
import { checkoutSelectionSchema } from "@/lib/validators/payments";
import { CheckoutClient } from "@/components/payments/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "INR Level Checkout",
  description:
    "Pay-per-level or full 5-level package INR checkout via Razorpay with 18% itemized GST and HMAC-SHA256 verification.",
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ level?: string }>;
}) {
  const resolvedParams = await searchParams;
  const parsedLevel = checkoutSelectionSchema.safeParse(
    resolvedParams.level?.toUpperCase()
  );
  const initialLevelCode: CheckoutLevelCode = parsedLevel.success
    ? parsedLevel.data
    : "L1";

  const actor = await resolveCurrentPaymentActor();
  if (!actor) {
    redirect(`/login?next=/checkout?level=${initialLevelCode}`);
  }

  const repo = getPaymentRepository();
  const unlockedLevels = await repo.getUnlockedLevelCodes(actor.userId);
  const supplier = getGstSupplierInfo();

  return (
    <CheckoutClient
      initialLevelCode={initialLevelCode}
      initialUnlockedLevels={unlockedLevels}
      actor={actor}
      isSandboxMode={isPaymentSandboxMode()}
      supplierName={supplier.legalName}
      supplierGstin={supplier.gstin}
      sacCode={supplier.sacCode}
    />
  );
}
