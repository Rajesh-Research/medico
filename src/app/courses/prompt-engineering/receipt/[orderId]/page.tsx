import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Download, ShieldCheck } from "lucide-react";
import { formatInrFromPaise, NON_CLINICAL_DISCLAIMER } from "@/data/catalog";
import {
  getPromptLevelSlugForCode,
  PROMPT_COURSE_META,
} from "@/data/courses/prompt-engineering";
import { getCoursePaymentRepository } from "@/lib/courses/payments";
import { getGstSupplierInfo } from "@/lib/payments/config";
import { resolveCurrentPaymentActor } from "@/lib/payments/store";
import { AveeranexLogo } from "@/components/layout/AveeranexLogo";
import { PrintReceiptButton } from "@/components/payments/PrintReceiptButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Course GST Tax Receipt | AVEERANEX",
  description:
    "Itemized Indian GST tax receipt for AVEERANEX Prompt Engineering for Medicos level unlock.",
};

export default async function CourseGstReceiptPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  const actor = await resolveCurrentPaymentActor();
  if (!actor) {
    redirect(`/login?next=/courses/prompt-engineering/receipt/${orderId}`);
  }

  const repo = getCoursePaymentRepository();
  const record = await repo.getOrderByIdForUser(actor.userId, orderId);
  if (!record) {
    notFound();
  }

  const { order, payment, unlock, unlocks } = record;
  const supplier = getGstSupplierInfo();
  const halfGstPaise = Math.floor(order.gstAmountPaise / 2);
  const remainderGstPaise = order.gstAmountPaise - halfGstPaise;
  const isAllPackage = order.levelCode === "ALL";
  const levelSlug =
    order.levelCode === "ALL"
      ? "basics"
      : getPromptLevelSlugForCode(order.levelCode);
  const activeUnlocksCount = unlocks.filter((u) => !u.revokedAt).length;
  const hasRevokedUnlock = unlocks.some((u) => Boolean(u.revokedAt));

  const issuedDate = new Date(
    payment?.capturedAt ?? order.createdAt
  ).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <section className="min-h-screen bg-[#222629] py-10 sm:py-12 print:bg-white print:py-0">
      <div className="mx-auto max-w-3xl space-y-5 px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
          <Button variant="outline" size="sm" asChild>
            <Link href="/courses/prompt-engineering">
              <ArrowLeft className="h-4 w-4" />
              Back to Course Overview
            </Link>
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <PrintReceiptButton />
            <Button size="sm" variant="secondary" asChild>
              <a
                href={
                  isAllPackage
                    ? "/api/courses/prompt-engineering/PE4/pdf?download=1"
                    : order.levelCode === "PE1"
                      ? "/api/courses/prompt-engineering/PE1/pdf?module=2&download=1"
                      : `/api/courses/prompt-engineering/${order.levelCode}/pdf?download=1`
                }
              >
                <Download className="h-4 w-4" />
                {isAllPackage
                  ? "Download Level 4 PDF"
                  : order.levelCode === "PE1"
                    ? "Download Module 2 PDF"
                    : `Download ${order.levelCode} PDF`}
              </a>
            </Button>
            <Button size="sm" asChild>
              <Link
                href={
                  isAllPackage
                    ? "/courses/prompt-engineering"
                    : order.levelCode === "PE1"
                      ? "/courses/prompt-engineering/basics?module=2"
                      : `/courses/prompt-engineering/${levelSlug}`
                }
              >
                {isAllPackage
                  ? "Open Full Course"
                  : order.levelCode === "PE1"
                    ? "Open Module 2 Studio"
                    : "Open Level Studio"}
              </Link>
            </Button>
          </div>
        </div>

        <Card className="keep-light overflow-hidden border-2 border-slate-200 bg-white text-slate-900 shadow-sm print:border print:shadow-none">
          <div className="h-2.5 w-full bg-[#7A1C24]" />
          <CardContent className="space-y-6 p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-start">
              <div className="flex flex-col items-start gap-3">
                <AveeranexLogo className="h-9 w-auto" />
                <div>
                  <p className="text-xs font-extrabold tracking-widest text-[#7A1C24] uppercase">
                    Tax Receipt · Course Workbook Unlock
                  </p>
                  <h1 className="text-xl font-extrabold text-slate-900">
                    {supplier.legalName}
                  </h1>
                  <p className="text-xs text-slate-600">
                    {PROMPT_COURSE_META.title} · {supplier.country}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Supplier GSTIN: <strong>{supplier.gstin}</strong> · SAC:{" "}
                    <strong>{supplier.sacCode}</strong>
                  </p>
                </div>
              </div>

              <div className="space-y-1 text-left sm:text-right">
                <p className="text-xs font-bold text-slate-500 uppercase">
                  Receipt Number
                </p>
                <p className="font-mono text-sm font-extrabold text-slate-900">
                  {order.receiptNumber}
                </p>
                <p className="text-xs text-slate-600">{issuedDate}</p>
                <div className="flex flex-wrap gap-1.5 pt-1 sm:justify-end">
                  <Badge variant={order.status === "paid" ? "maroonSoft" : "outline"}>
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

            <div className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2">
              <div className="space-y-1">
                <p className="font-extrabold tracking-wider text-slate-500 uppercase">
                  Billed To Learner
                </p>
                <p className="text-sm font-bold text-slate-900">
                  {record.buyerName}
                </p>
                <p className="text-slate-600">{record.buyerEmail}</p>
                <p className="text-slate-600">
                  Place of Supply: <strong>{record.buyerState}</strong>
                </p>
                {record.buyerGstin ? (
                  <p className="text-slate-600">
                    Buyer GSTIN:{" "}
                    <strong className="font-mono">{record.buyerGstin}</strong>
                  </p>
                ) : null}
              </div>

              <div className="space-y-1">
                <p className="font-extrabold tracking-wider text-slate-500 uppercase">
                  Razorpay Payment Reference
                </p>
                <p className="text-slate-700">
                  Order ID:{" "}
                  <code className="font-mono text-xs">{order.razorpayOrderId}</code>
                </p>
                <p className="text-slate-700">
                  Payment ID:{" "}
                  <code className="font-mono text-xs">
                    {payment?.razorpayPaymentId ?? "Pending"}
                  </code>
                </p>
                <p className="text-slate-700">
                  Unlock Status:{" "}
                  <strong>
                    {isAllPackage
                      ? activeUnlocksCount > 0
                        ? `Active (All 4 Levels: PE1–PE4)`
                        : hasRevokedUnlock
                          ? "Revoked / Refunded"
                          : "Locked"
                      : unlock && !unlock.revokedAt
                        ? `Active (${order.levelCode})`
                        : unlock?.revokedAt
                          ? "Revoked / Refunded"
                          : "Locked"}
                  </strong>
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    <th className="px-4 py-3">Description &amp; SAC</th>
                    <th className="px-4 py-3 text-right">Amount (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900">
                        {PROMPT_COURSE_META.title} — {order.levelTitle}
                      </p>
                      <p className="text-xs text-slate-500">
                        SKU: {order.sku} · SAC: {supplier.sacCode} · One-Time
                        Course &amp; Workbook PDF Unlock
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                      {formatInrFromPaise(order.baseAmountPaise)}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 text-slate-600">
                      CGST @ 9% + SGST @ 9% / IGST @ 18% (
                      {formatInrFromPaise(halfGstPaise)} +{" "}
                      {formatInrFromPaise(remainderGstPaise)})
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-700">
                      {formatInrFromPaise(order.gstAmountPaise)}
                    </td>
                  </tr>
                  <tr className="bg-slate-50 font-extrabold text-slate-900">
                    <td className="px-4 py-3.5">Total INR Paid (Incl. 18% GST)</td>
                    <td className="px-4 py-3.5 text-right text-base text-[#7A1C24]">
                      {formatInrFromPaise(order.totalAmountPaise)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-[11px] leading-relaxed text-slate-600">
              <strong className="text-slate-900">Non-Clinical Scope Notice:</strong>{" "}
              {NON_CLINICAL_DISCLAIMER} Support:{" "}
              <a
                href={`mailto:${supplier.supportEmail}`}
                className="font-semibold text-[#7A1C24] underline"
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
