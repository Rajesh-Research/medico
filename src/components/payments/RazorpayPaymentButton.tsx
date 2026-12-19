"use client";

import * as React from "react";
import type { CheckoutLevelCode } from "@/lib/payments/types";

export const RAZORPAY_PAYMENT_BUTTON_ID = "pl_UDxpYvP2y0tWLW";

interface RazorpayPaymentButtonProps {
  paymentButtonId?: string;
  amountRupees: number;
  levelCode: CheckoutLevelCode;
  levelTitle: string;
  prefillName?: string;
  prefillEmail?: string;
}

export function RazorpayPaymentButton({
  paymentButtonId = RAZORPAY_PAYMENT_BUTTON_ID,
  amountRupees,
  levelCode,
  levelTitle,
  prefillName,
  prefillEmail,
}: RazorpayPaymentButtonProps) {
  const formRef = React.useRef<HTMLFormElement | null>(null);

  React.useEffect(() => {
    const formEl = formRef.current;
    if (!formEl) return;

    formEl.innerHTML = "";

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/payment-button.js";
    script.async = true;
    script.setAttribute("data-payment_button_id", paymentButtonId);
    script.setAttribute("data-prefill.amount.amount", String(amountRupees));
    script.setAttribute("data-prefill.amount.level_fee", String(amountRupees));
    script.setAttribute("data-selected-level", levelCode);
    script.setAttribute("data-level-title", levelTitle);

    const trimmedName = prefillName?.trim();
    if (trimmedName) {
      script.setAttribute("data-prefill.name", trimmedName);
    }

    const trimmedEmail = prefillEmail?.trim();
    if (trimmedEmail) {
      script.setAttribute("data-prefill.email", trimmedEmail);
    }

    formEl.appendChild(script);

    return () => {
      formEl.innerHTML = "";
    };
  }, [
    paymentButtonId,
    amountRupees,
    levelCode,
    levelTitle,
    prefillName,
    prefillEmail,
  ]);

  return (
    <form
      ref={formRef}
      data-testid="razorpay-payment-button-form"
      aria-label={`Razorpay Quick Pay button for ${levelTitle} (${amountRupees} INR)`}
      className="flex min-h-[44px] items-center justify-center"
    />
  );
}
