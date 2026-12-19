"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, Receipt, ShieldAlert } from "lucide-react";
import {
  FULL_PACKAGE_CATALOG,
  LEVELS_CATALOG,
  NON_CLINICAL_DISCLAIMER,
} from "@/data/catalog";
import { useHospital3DStore } from "@/store/useHospital3DStore";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function LevelUnlockGateModal() {
  const lockedRoomPrompt = useHospital3DStore((s) => s.lockedRoomPrompt);
  const closeLockedRoomPrompt = useHospital3DStore(
    (s) => s.closeLockedRoomPrompt
  );

  const levelItem = lockedRoomPrompt
    ? LEVELS_CATALOG.find((lvl) => lvl.code === lockedRoomPrompt) ?? null
    : null;

  return (
    <Dialog
      open={Boolean(levelItem)}
      onOpenChange={(open) => {
        if (!open) closeLockedRoomPrompt();
      }}
    >
      {levelItem ? (
        <DialogContent className="max-w-lg overflow-hidden p-0">
          <div
            className="h-2.5 w-full"
            style={{ backgroundColor: levelItem.accentHex }}
          />
          <div className="space-y-4 p-6">
            <DialogHeader>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-extrabold text-white"
                  style={{ backgroundColor: levelItem.accentHex }}
                >
                  <Lock className="h-3 w-3" />
                  {levelItem.code} Locked
                </span>
                <Badge variant="outline" className="text-[11px]">
                  One-Time Unlock · No Subscription
                </Badge>
              </div>
              <DialogTitle className="pt-2 text-xl">
                {levelItem.title} — {levelItem.roomName}
              </DialogTitle>
              <DialogDescription>{levelItem.description}</DialogDescription>
            </DialogHeader>

            <div className="rounded-xl border border-slate-200 bg-[var(--brand-grey)]/75 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>10 Interactive Stations (3D + 2D Accessible Parity)</span>
                <span className="font-bold text-slate-800">
                  {levelItem.price.formattedBase}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>18% GST (Itemized Indian Tax · SAC 999293)</span>
                <span className="font-semibold text-slate-800">
                  {levelItem.price.formattedGst}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-[var(--brand-slate)]">
                <span>Total INR Payable</span>
                <span className="text-[var(--brand-maroon)]">
                  {levelItem.price.formattedTotal}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600">
              {levelItem.learningOutcomes.slice(0, 2).map((outcome) => (
                <p key={outcome} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                  <span>{outcome}</span>
                </p>
              ))}
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-3 text-[11px] leading-relaxed text-amber-950">
              <span className="inline-flex items-center gap-1 font-bold">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-700" />
                Educational Scope:
              </span>{" "}
              {NON_CLINICAL_DISCLAIMER}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <Button asChild className="w-full sm:flex-1">
                <Link
                  href={`/checkout?level=${levelItem.code}`}
                  onClick={() => closeLockedRoomPrompt()}
                >
                  Unlock {levelItem.code} via Razorpay (
                  {levelItem.price.formattedTotal})
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" asChild className="w-full sm:w-auto">
                <Link href="/payments" onClick={() => closeLockedRoomPrompt()}>
                  <Receipt className="h-4 w-4" />
                  View Payment History
                </Link>
              </Button>
            </div>

            <div className="border-t border-slate-200 pt-2 text-center">
              <Link
                href="/checkout?level=ALL"
                onClick={() => closeLockedRoomPrompt()}
                className="text-xs font-semibold text-[#61892F] hover:underline"
              >
                Or unlock entire 5-level package ({FULL_PACKAGE_CATALOG.price.formattedTotal}) &rarr;
              </Link>
            </div>
          </div>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}
