import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Lock,
  Receipt,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import {
  formatInrFromPaise,
  FULL_PACKAGE_CATALOG,
  LEVELS_CATALOG,
} from "@/data/catalog";
import { isPaymentSandboxMode } from "@/lib/payments/config";
import {
  getPaymentRepository,
  resolveCurrentPaymentActor,
} from "@/lib/payments/store";
import { NonClinicalNotice } from "@/components/marketing/NonClinicalNotice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Payment History & Level Unlocks",
  description:
    "View your unlocked AVEERANEX AI-Ready Medico 2030 levels, Razorpay INR order records, and itemized 18% GST receipts.",
};

const ORDER_STATUS_STYLE: Record<string, string> = {
  paid: "bg-[#24301C] text-[#BEF264] border-[#61892F]",
  created: "bg-[#31363B] text-[#E6E9EB] border-[#5A6066]",
  pending: "bg-[#162736] text-sky-200 border-sky-400/50",
  failed: "bg-[#3B1D24] text-rose-200 border-rose-400/50",
  refunded: "bg-[#2E2616] text-amber-200 border-amber-400/50",
  cancelled: "bg-[#222629] text-[#B6BCC2] border-[#474B4F]",
};

export default async function PaymentsHistoryPage() {
  const actor = await resolveCurrentPaymentActor();
  if (!actor) {
    redirect("/login?next=/payments");
  }

  const repo = getPaymentRepository();
  const [unlockedLevels, orders] = await Promise.all([
    repo.getUnlockedLevelCodes(actor.userId),
    repo.listOrdersForUser(actor.userId),
  ]);

  const paidOrders = orders.filter((item) => item.order.status === "paid");
  const totalPaidPaise = paidOrders.reduce(
    (sum, item) => sum + item.order.totalAmountPaise,
    0
  );
  const sandboxMode = isPaymentSandboxMode();

  return (
    <section className="bg-[var(--brand-grey)]/55 py-10 sm:py-12">
      <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="maroonSoft">Individual Billing Ledger</Badge>
              {sandboxMode ? (
                <Badge
                  variant="outline"
                  className="border-amber-300 bg-amber-50 text-amber-900"
                >
                  Razorpay Sandbox Mode
                </Badge>
              ) : null}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--brand-slate)] sm:text-3xl">
              Payment History &amp; Level Unlocks
            </h1>
            <p className="text-sm text-slate-600">
              {actor.fullName} ({actor.email}) · Strictly individual unlock
              records and downloadable GST tax receipts.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {unlockedLevels.length < 5 ? (
              <Button asChild size="sm">
                <Link href="/checkout?level=ALL">
                  <CreditCard className="h-4 w-4" />
                  Unlock Entire Package ({FULL_PACKAGE_CATALOG.price.formattedTotal})
                </Link>
              </Button>
            ) : null}
            <Button
              asChild
              size="sm"
              variant={unlockedLevels.length < 5 ? "outline" : "default"}
            >
              <Link href="/checkout">
                <CreditCard className="h-4 w-4" />
                Unlock Single Level
              </Link>
            </Button>
            <Button variant="outline" asChild size="sm">
              <Link href="/hospital">
                3D Digital Hospital
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Unlocked Levels
              </p>
              <p
                data-testid="payments-unlocked-count"
                className="mt-1 text-2xl font-extrabold text-[var(--brand-slate)]"
              >
                {unlockedLevels.length} / 5
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Pay-per-level individual access
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Total Paid (Incl. 18% GST)
              </p>
              <p
                data-testid="payments-total-paid"
                className="mt-1 text-2xl font-extrabold text-[var(--brand-maroon)]"
              >
                {formatInrFromPaise(totalPaidPaise)}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                One-time INR charges · Zero subscriptions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                Verified GST Receipts
              </p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                {paidOrders.length}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                HMAC-SHA256 verified orders
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Five-Level Access Matrix */}
        <Card>
          <CardHeader className="border-b border-slate-100 pb-4">
            <CardTitle className="text-lg">
              Five-Level Unlock &amp; Access Matrix
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 pt-5 md:grid-cols-2 lg:grid-cols-5">
            {LEVELS_CATALOG.map((lvl) => {
              const unlocked = unlockedLevels.includes(lvl.code);
              return (
                <div
                  key={lvl.code}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className="rounded-full px-2 py-0.5 text-[11px] font-extrabold text-white"
                        style={{ backgroundColor: lvl.accentHex }}
                      >
                        {lvl.code}
                      </span>
                      {unlocked ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <Unlock className="h-3.5 w-3.5" />
                          Unlocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                          <Lock className="h-3.5 w-3.5" />
                          Locked
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-bold text-[var(--brand-slate)]">
                      {lvl.title}
                    </p>
                    <p className="text-xs text-slate-500">{lvl.roomName}</p>
                  </div>

                  <div className="space-y-2 border-t border-slate-100 pt-2.5">
                    <p className="text-xs font-semibold text-slate-700">
                      {lvl.price.formattedBase} + {lvl.price.formattedGst} GST ={" "}
                      <span className="font-extrabold text-[var(--brand-maroon)]">
                        {lvl.price.formattedTotal}
                      </span>
                    </p>
                    {unlocked ? (
                      <Button
                        size="sm"
                        variant="outline"
                        asChild
                        className="w-full"
                      >
                        <Link href="/hospital">Enter Wing</Link>
                      </Button>
                    ) : (
                      <Button size="sm" asChild className="w-full">
                        <Link href={`/checkout?level=${lvl.code}`}>
                          Unlock {lvl.code}
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Chronological Order & GST Ledger */}
        <Card className="overflow-hidden">
          <CardHeader className="border-b border-[#34383C] bg-[#1B1E21]">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Receipt className="h-5 w-5 text-[var(--brand-maroon)]" />
              Order &amp; Razorpay Payment Ledger
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {orders.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-600">
                <p>No Razorpay orders recorded yet for your account.</p>
                <Button asChild size="sm" className="mt-4">
                  <Link href="/checkout?level=L1">
                    Unlock Level 1 ({LEVELS_CATALOG[0].price.formattedTotal})
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                      <th className="px-4 py-3">Receipt &amp; Date</th>
                      <th className="px-4 py-3">Level</th>
                      <th className="px-4 py-3">Razorpay IDs</th>
                      <th className="px-4 py-3 text-right">
                        Base + 18% GST = Total
                      </th>
                      <th className="px-4 py-3">Status &amp; Verification</th>
                      <th className="px-4 py-3 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {orders.map(({ order, payment }) => {
                      const statusClass =
                        ORDER_STATUS_STYLE[order.status] ??
                        "bg-slate-100 text-slate-800 border-slate-200";
                      const dateStr = new Date(
                        order.createdAt
                      ).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      });

                      return (
                        <tr key={order.id} className="hover:bg-[#31363B]/60">
                          <td className="px-4 py-3.5 align-top">
                            <p className="font-mono text-xs font-bold text-[var(--brand-slate)]">
                              {order.receiptNumber}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {dateStr}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <p className="font-bold text-[var(--brand-slate)]">
                              {order.levelCode === "ALL"
                                ? order.levelTitle
                                : `${order.levelCode}: ${order.levelTitle}`}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {order.roomName}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 align-top font-mono text-[11px] text-slate-600">
                            <p>Order: {order.razorpayOrderId}</p>
                            {payment ? (
                              <p>
                                Pay: {payment.razorpayPaymentId}
                                {payment.method
                                  ? ` (${payment.method.toUpperCase()})`
                                  : ""}
                              </p>
                            ) : (
                              <p className="text-slate-400">Awaiting payment</p>
                            )}
                          </td>
                          <td className="px-4 py-3.5 text-right align-top">
                            <p className="text-[11px] text-slate-600">
                              {formatInrFromPaise(order.baseAmountPaise)} +{" "}
                              {formatInrFromPaise(order.gstAmountPaise)} GST
                            </p>
                            <p className="font-extrabold text-[var(--brand-slate)]">
                              {formatInrFromPaise(order.totalAmountPaise)}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 align-top">
                            <div className="flex flex-col gap-1">
                              <span
                                className={`w-fit rounded-full border px-2 py-0.5 text-[11px] font-bold uppercase ${statusClass}`}
                              >
                                {order.status}
                              </span>
                              {payment?.signatureVerified ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                  <ShieldCheck className="h-3.5 w-3.5" />
                                  HMAC-SHA256 Verified
                                </span>
                              ) : order.status === "paid" ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Captured
                                </span>
                              ) : null}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-right align-top">
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/payments/receipt/${order.id}`}>
                                View GST Receipt
                              </Link>
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <NonClinicalNotice />
      </div>
    </section>
  );
}
