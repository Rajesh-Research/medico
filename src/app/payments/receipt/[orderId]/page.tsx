import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { formatInrFromPaise, NON_CLINICAL_DISCLAIMER } from "@/data/catalog";
import { getGstSupplierInfo } from "@/lib/payments/config";
import {
  getPaymentRepository,
  resolveCurrentPaymentActor,
} from "@/lib/payments/store";
import { AveeranexLogo } from "@/components/layout/AveeranexLogo";
import { PrintReceiptButton } from "@/components/payments/PrintReceiptButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "GST Tax Receipt",
  description:
    "Itemized Indian GST tax receipt for AVEERANEX AI-Ready Medico 2030 level unlock.",
};

export default async function GstReceiptPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  const actor = await resolveCurrentPaymentActor();
  if (!actor) {
    redirect(`/login?next=/payments/receipt/${orderId}`);
  }

  const repo = getPaymentRepository();
  const record = await repo.getOrderByIdForUser(actor.userId, orderId);
  if (!record) {
    notFound();
  }

  const { order, payment, unlock } = record;
  const supplier = getGstSupplierInfo();
  const halfGstPaise = Math.floor(order.gstAmountPaise / 2);
  const remainderGstPaise = order.gstAmountPaise - halfGstPaise;

  const issuedDate = new Date(
    payment?.capturedAt ?? order.createdAt
  ).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <section className="bg-[#222629] py-10 sm:py-12 print:bg-white print:py-0">
      <div className="mx-auto max-w-3xl space-y-5 px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
          <Button variant="outline" size="sm" asChild>
            <Link href="/payments">
              <ArrowLeft className="h-4 w-4" />
              Back to Payment History
            </Link>
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <PrintReceiptButton />
            <Button size="sm" asChild>
              <Link href="/hospital">Enter 3D Digital Hospital</Link>
            </Button>
          </div>
        </div>

        <Card className="keep-light overflow-hidden border-2 border-slate-200 bg-white text-slate-900 shadow-sm print:border print:shadow-none">
          <div className="h-2.5 w-full bg-[var(--brand-maroon)]" />
          <CardContent className="space-y-6 p-6 sm:p-8">
            {/* Supplier Header */}
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-start">
              <div className="flex flex-col items-start gap-3">
                <AveeranexLogo className="h-9 w-auto" />
                <div>
                  <p className="text-xs font-extrabold tracking-widest text-[var(--brand-maroon)] uppercase">
                    Tax Receipt · Digital Education Unlock
                  </p>
                  <h1 className="text-xl font-extrabold text-[var(--brand-slate)]">
                    {supplier.legalName}
                  </h1>
                  <p className="text-xs text-slate-600">
                    {supplier.productName} · {supplier.country}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Supplier GSTIN: <strong>{supplier.gstin}</strong> · SAC:{" "}
                    <strong>{supplier.sacCode}</strong>
                  </p>
                </div>
              </div>

              <div className="space-y-1 text-left sm:text-right">
                <p className="text-xs font-bold uppercase text-slate-500">
                  Receipt Number
                </p>
                <p className="font-mono text-sm font-extrabold text-[var(--brand-slate)]">
                  {order.receiptNumber}
                </p>
                <p className="text-xs text-slate-600">{issuedDate}</p>
                <div className="pt-1 flex flex-wrap gap-1.5 sm:justify-end">
                  <Badge
                    variant={
                      order.status === "paid"
                        ? "maroonSoft"
                        : "outline"
                    }
                  >
                    Status: {order.status.toUpperCase()}
                  </Badge>
                  {payment?.signatureVerified ? (
                    <Badge
                      variant="outline"
                      className="border-emerald-300 bg-emerald-50 text-emerald-800"
                    >
                      <ShieldCheck className="h-3 w-3" />
                      HMAC-SHA256 Verified
                    </Badge>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Recipient & Razorpay Metadata */}
            <div className="grid gap-4 rounded-xl border border-slate-200 bg-[var(--brand-grey)]/55 p-4 text-xs sm:grid-cols-2">
              <div className="space-y-1">
                <p className="font-extrabold uppercase tracking-wider text-slate-500">
                  Billed To Learner
                </p>
                <p className="text-sm font-bold text-[var(--brand-slate)]">
                  {record.buyerName}
                </p>
                <p className="text-slate-600">{record.buyerEmail}</p>
                {record.buyerInstitution ? (
                  <p className="text-slate-600">{record.buyerInstitution}</p>
                ) : null}
                <p className="text-slate-600">
                  Place of Supply: <strong>{record.buyerState}</strong>
                </p>
                {record.buyerGstin ? (
                  <p className="text-slate-600">
                    Buyer GSTIN: <strong className="font-mono">{record.buyerGstin}</strong>
                  </p>
                ) : null}
              </div>

              <div className="space-y-1">
                <p className="font-extrabold uppercase tracking-wider text-slate-500">
                  Razorpay Payment Reference
                </p>
                <p className="text-slate-700">
                  Order ID:{" "}
                  <code className="font-mono text-xs">
                    {order.razorpayOrderId}
                  </code>
                </p>
                <p className="text-slate-700">
                  Payment ID:{" "}
                  <code className="font-mono text-xs">
                    {payment?.razorpayPaymentId ?? "Pending"}
                  </code>
                </p>
                <p className="text-slate-700">
                  Method:{" "}
                  <strong className="uppercase">
                    {payment?.method ?? "Razorpay INR"}
                  </strong>
                </p>
                <p className="text-slate-700">
                  Unlock Status:{" "}
                  <strong>
                    {unlock && !unlock.revokedAt
                      ? order.levelCode === "ALL"
                        ? "Active (All 5 Levels)"
                        : `Active (${order.levelCode})`
                      : unlock?.revokedAt
                        ? "Revoked / Refunded"
                        : "Locked"}
                  </strong>
                </p>
              </div>
            </div>

            {/* Itemized GST Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Description &amp; SAC</th>
                    <th className="px-4 py-3 text-right">Amount (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[var(--brand-slate)]">
                        {order.levelCode === "ALL"
                          ? `${order.levelTitle} — ${order.roomName}`
                          : `${order.levelCode}: ${order.levelTitle} — ${order.roomName}`}
                      </p>
                      <p className="text-xs text-slate-500">
                        SKU: {order.sku} · SAC: {supplier.sacCode} · One-Time
                        Individual Program Unlock (No Subscription)
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-[var(--brand-slate)]">
                      {formatInrFromPaise(order.baseAmountPaise)}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-slate-600">
                      Central GST (CGST @ 9%) + State GST (SGST @ 9%) / IGST
                      @ 18% ({formatInrFromPaise(halfGstPaise)} +{" "}
                      {formatInrFromPaise(remainderGstPaise)})
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-700">
                      {formatInrFromPaise(order.gstAmountPaise)}
                    </td>
                  </tr>
                  <tr className="bg-[var(--brand-grey)]/75 font-extrabold text-[var(--brand-slate)]">
                    <td className="px-4 py-3.5">Total INR Paid (Incl. 18% GST)</td>
                    <td className="px-4 py-3.5 text-right text-base text-[var(--brand-maroon)]">
                      {formatInrFromPaise(order.totalAmountPaise)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Mandatory Non-Clinical Disclaimer */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[11px] leading-relaxed text-slate-600">
              <strong className="text-[var(--brand-slate)]">
                Non-Clinical Scope Notice:
              </strong>{" "}
              {NON_CLINICAL_DISCLAIMER} Support:{" "}
              <a
                href={`mailto:${supplier.supportEmail}`}
                className="font-semibold text-[var(--brand-maroon)] underline"
              >
                {supplier.supportEmail}
              </a>
              .
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
