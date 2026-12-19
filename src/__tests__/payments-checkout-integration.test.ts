import fs from "node:fs";
import path from "node:path";
import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET as historyGet } from "@/app/api/payments/history/route";
import { POST as createOrderPost } from "@/app/api/payments/orders/route";
import { POST as sandboxCompletePost } from "@/app/api/payments/sandbox/complete/route";
import { POST as verifyPaymentPost } from "@/app/api/payments/verify/route";
import { POST as webhookPost } from "@/app/api/payments/webhook/route";
import { CheckoutClient } from "@/components/payments/CheckoutClient";
import type { LevelRoomId } from "@/data/hospital-layout";
import {
  advanceTriageStepAction,
  submitChallengeResponseAction,
} from "@/lib/actions/assessment";
import { SANDBOX_RAZORPAY_DEFAULTS } from "@/lib/payments/config";
import {
  computeRazorpayWebhookSignature,
  createRazorpayRemoteOrder,
} from "@/lib/payments/razorpay";
import {
  getPaymentRepository,
  resetSandboxPaymentStore,
  SANDBOX_DEFAULT_ACTOR,
} from "@/lib/payments/store";

function jsonRequest(url: string, body: unknown): Request {
  return new Request(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function collectTsFiles(dirPath: string): string[] {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectTsFiles(fullPath));
    } else if (
      entry.isFile() &&
      (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx"))
    ) {
      files.push(fullPath);
    }
  }
  return files;
}

describe("Phase 5 Razorpay INR Checkout, Verification & Webhooks", () => {
  beforeEach(() => {
    resetSandboxPaymentStore();
  });

  it("creates server-authoritative INR orders with exact 18% GST for all 5 levels", async () => {
    const expectedPaise: Array<{
      levelCode: LevelRoomId;
      base: number;
      gst: number;
      total: number;
    }> = [
      { levelCode: "L1", base: 1017, gst: 183, total: 1200 },
      { levelCode: "L2", base: 5169, gst: 931, total: 6100 },
      { levelCode: "L3", base: 10424, gst: 1876, total: 12300 },
      { levelCode: "L4", base: 31441, gst: 5659, total: 37100 },
      { levelCode: "L5", base: 83898, gst: 15102, total: 99000 },
    ];

    for (const row of expectedPaise) {
      const res = await createOrderPost(
        jsonRequest("http://localhost:3000/api/payments/orders", {
          levelCode: row.levelCode,
          // Client tampering attempt should be ignored completely
          amountPaise: 100,
          totalAmountPaise: 100,
        })
      );
      expect(res.status).toBe(201);
      const json = (await res.json()) as {
        order: {
          levelCode: string;
          baseAmountPaise: number;
          gstAmountPaise: number;
          totalAmountPaise: number;
          receiptNumber: string;
          currency: string;
        };
        razorpay: { orderId: string; amountPaise: number };
      };

      expect(json.order.levelCode).toBe(row.levelCode);
      expect(json.order.currency).toBe("INR");
      expect(json.order.baseAmountPaise).toBe(row.base);
      expect(json.order.gstAmountPaise).toBe(row.gst);
      expect(json.order.totalAmountPaise).toBe(row.total);
      expect(json.razorpay.amountPaise).toBe(row.total);
      expect(json.order.receiptNumber).toMatch(/^AVNX-DWC-\d{8}-L[1-5]-/);
      expect(json.razorpay.orderId).toMatch(/^order_sandbox_/);
    }

    const invalidLevelRes = await createOrderPost(
      jsonRequest("http://localhost:3000/api/payments/orders", {
        levelCode: "L9",
      })
    );
    expect(invalidLevelRes.status).toBe(400);

    const invalidGstinRes = await createOrderPost(
      jsonRequest("http://localhost:3000/api/payments/orders", {
        levelCode: "L1",
        buyerGstin: "BAD_GSTIN",
      })
    );
    expect(invalidGstinRes.status).toBe(400);
  });

  it("calls Razorpay Orders REST API cleanly with Basic Auth when live mode is forced", async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: "order_live_mock_123",
          amount: 6100,
          currency: "INR",
          receipt: "AVNX-DWC-TEST",
          status: "created",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const remote = await createRazorpayRemoteOrder({
      amountPaise: 6100,
      receipt: "AVNX-DWC-TEST",
      notes: { level_code: "L2" },
      forceLive: true,
      fetchImpl: fetchMock,
    });

    expect(remote.id).toBe("order_live_mock_123");
    expect(remote.mode).toBe("live");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [calledUrl, init] = fetchMock.mock.calls[0];
    expect(calledUrl).toBe("https://api.razorpay.com/v1/orders");
    expect(init?.method).toBe("POST");
    const headers = init?.headers as Record<string, string>;
    expect(headers.Authorization).toMatch(/^Basic /);
    expect(JSON.parse(init?.body as string)).toEqual({
      amount: 6100,
      currency: "INR",
      receipt: "AVNX-DWC-TEST",
      notes: { level_code: "L2" },
    });
  });

  it("enforces HMAC-SHA256 signature verification, idempotent replay, and duplicate-unlock 409", async () => {
    const orderRes = await createOrderPost(
      jsonRequest("http://localhost:3000/api/payments/orders", {
        levelCode: "L1",
      })
    );
    const { order } = (await orderRes.json()) as {
      order: { id: string; razorpayOrderId: string };
    };

    // 1. Tampered signature must fail with 400 INVALID_SIGNATURE and keep L1 locked
    const tamperedSimRes = await sandboxCompletePost(
      jsonRequest("http://localhost:3000/api/payments/sandbox/complete", {
        orderId: order.id,
        outcome: "tampered_signature",
        method: "upi",
      })
    );
    expect(tamperedSimRes.status).toBe(200);
    const tamperedPayload = await tamperedSimRes.json();

    const tamperedVerifyRes = await verifyPaymentPost(
      jsonRequest("http://localhost:3000/api/payments/verify", tamperedPayload)
    );
    expect(tamperedVerifyRes.status).toBe(400);
    const tamperedJson = (await tamperedVerifyRes.json()) as {
      verified: boolean;
      error: string;
    };
    expect(tamperedJson.verified).toBe(false);
    expect(tamperedJson.error).toBe("INVALID_SIGNATURE");

    const repo = getPaymentRepository();
    expect(
      await repo.isLevelUnlocked(SANDBOX_DEFAULT_ACTOR.userId, "L1")
    ).toBe(false);

    // 2. Valid signature succeeds, unlocks L1, and supports idempotent replay
    const validSimRes = await sandboxCompletePost(
      jsonRequest("http://localhost:3000/api/payments/sandbox/complete", {
        orderId: order.id,
        outcome: "success",
        method: "upi",
      })
    );
    const validPayload = await validSimRes.json();

    const verifyRes = await verifyPaymentPost(
      jsonRequest("http://localhost:3000/api/payments/verify", validPayload)
    );
    expect(verifyRes.status).toBe(200);
    const verifyJson = (await verifyRes.json()) as {
      verified: boolean;
      alreadyProcessed: boolean;
      receiptUrl: string;
      unlock: { levelCode: string };
    };
    expect(verifyJson.verified).toBe(true);
    expect(verifyJson.alreadyProcessed).toBe(false);
    expect(verifyJson.unlock.levelCode).toBe("L1");
    expect(verifyJson.receiptUrl).toBe(`/payments/receipt/${order.id}`);
    expect(
      await repo.isLevelUnlocked(SANDBOX_DEFAULT_ACTOR.userId, "L1")
    ).toBe(true);

    // Idempotent replay
    const replayVerifyRes = await verifyPaymentPost(
      jsonRequest("http://localhost:3000/api/payments/verify", validPayload)
    );
    expect(replayVerifyRes.status).toBe(200);
    const replayJson = (await replayVerifyRes.json()) as {
      verified: boolean;
      alreadyProcessed: boolean;
    };
    expect(replayJson.verified).toBe(true);
    expect(replayJson.alreadyProcessed).toBe(true);

    // Duplicate order creation blocked with 409 ALREADY_UNLOCKED
    const duplicateOrderRes = await createOrderPost(
      jsonRequest("http://localhost:3000/api/payments/orders", {
        levelCode: "L1",
      })
    );
    expect(duplicateOrderRes.status).toBe(409);
  });

  it("verifies webhook HMAC signatures, prevents replay duplication, and revokes unlocks on refund.processed", async () => {
    const orderRes = await createOrderPost(
      jsonRequest("http://localhost:3000/api/payments/orders", {
        levelCode: "L3",
      })
    );
    const { order } = (await orderRes.json()) as {
      order: { id: string; razorpayOrderId: string; totalAmountPaise: number };
    };

    const capturedBody = JSON.stringify({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_wh_l3_001",
            order_id: order.razorpayOrderId,
            amount: order.totalAmountPaise,
            currency: "INR",
            status: "captured",
            method: "netbanking",
          },
        },
      },
    });

    // Reject bad signature
    const badWhRes = await webhookPost(
      new Request("http://localhost:3000/api/payments/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": "0".repeat(64),
          "x-razorpay-event-id": "evt_bad",
        },
        body: capturedBody,
      })
    );
    expect(badWhRes.status).toBe(400);

    // Process valid signed payment.captured webhook
    const validSig = computeRazorpayWebhookSignature(
      capturedBody,
      SANDBOX_RAZORPAY_DEFAULTS.webhookSecret
    );
    const capRes = await webhookPost(
      new Request("http://localhost:3000/api/payments/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": validSig,
          "x-razorpay-event-id": "evt_l3_cap_01",
        },
        body: capturedBody,
      })
    );
    expect(capRes.status).toBe(200);
    const capJson = (await capRes.json()) as {
      status: string;
      unlockedLevel: string;
      idempotentReplay: boolean;
    };
    expect(capJson.status).toBe("unlocked");
    expect(capJson.unlockedLevel).toBe("L3");
    expect(capJson.idempotentReplay).toBe(false);

    // Replay same event ID -> idempotentReplay: true
    const dupRes = await webhookPost(
      new Request("http://localhost:3000/api/payments/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": validSig,
          "x-razorpay-event-id": "evt_l3_cap_01",
        },
        body: capturedBody,
      })
    );
    expect(dupRes.status).toBe(200);
    const dupJson = (await dupRes.json()) as { idempotentReplay: boolean };
    expect(dupJson.idempotentReplay).toBe(true);

    // Late payment.failed webhook never downgrades an already paid order
    const failedBody = JSON.stringify({
      event: "payment.failed",
      payload: {
        payment: {
          entity: {
            id: "pay_wh_l3_fail_late",
            order_id: order.razorpayOrderId,
            amount: order.totalAmountPaise,
            currency: "INR",
            status: "failed",
            method: "card",
          },
        },
      },
    });
    const failedSig = computeRazorpayWebhookSignature(
      failedBody,
      SANDBOX_RAZORPAY_DEFAULTS.webhookSecret
    );
    const lateFailRes = await webhookPost(
      new Request("http://localhost:3000/api/payments/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": failedSig,
          "x-razorpay-event-id": "evt_l3_late_fail",
        },
        body: failedBody,
      })
    );
    expect(lateFailRes.status).toBe(200);
    const lateFailJson = (await lateFailRes.json()) as { status: string };
    expect(lateFailJson.status).toBe("paid_preserved");

    const repo = getPaymentRepository();
    expect(
      await repo.isLevelUnlocked(SANDBOX_DEFAULT_ACTOR.userId, "L3")
    ).toBe(true);

    // refund.processed revokes the level unlock and marks order refunded
    const refundBody = JSON.stringify({
      event: "refund.processed",
      payload: {
        refund: {
          entity: {
            id: "rfnd_l3_001",
            payment_id: "pay_wh_l3_001",
            amount: order.totalAmountPaise,
            status: "processed",
          },
        },
      },
    });
    const refundSig = computeRazorpayWebhookSignature(
      refundBody,
      SANDBOX_RAZORPAY_DEFAULTS.webhookSecret
    );
    const refundRes = await webhookPost(
      new Request("http://localhost:3000/api/payments/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": refundSig,
          "x-razorpay-event-id": "evt_l3_refund_01",
        },
        body: refundBody,
      })
    );
    expect(refundRes.status).toBe(200);
    const refundJson = (await refundRes.json()) as {
      status: string;
      revokedLevel: string;
    };
    expect(refundJson.status).toBe("refunded_and_revoked");
    expect(refundJson.revokedLevel).toBe("L3");
    expect(
      await repo.isLevelUnlocked(SANDBOX_DEFAULT_ACTOR.userId, "L3")
    ).toBe(false);
  });

  it("enforces strict server-side level unlock gating across assessment Server Actions", async () => {
    // Blocked while L2 is locked
    await expect(
      submitChallengeResponseAction({
        stationId: "L2-S01",
        submission: {
          interactionType: "PROMPT_BUILDER",
          orderedBlockIds: [
            "l2_s01_role",
            "l2_s01_audience",
            "l2_s01_boundary",
            "l2_s01_format",
          ],
        },
      })
    ).rejects.toThrow(/LEVEL_LOCKED/);

    await expect(
      advanceTriageStepAction({
        stationId: "L2-S07",
        currentNodeId: "l2_s07_entry",
        edgeId: "l2_s07_e_safe_back",
      })
    ).rejects.toThrow(/LEVEL_LOCKED/);

    // Complete verified INR purchase for L2
    const orderRes = await createOrderPost(
      jsonRequest("http://localhost:3000/api/payments/orders", {
        levelCode: "L2",
      })
    );
    const { order } = (await orderRes.json()) as { order: { id: string } };
    const simRes = await sandboxCompletePost(
      jsonRequest("http://localhost:3000/api/payments/sandbox/complete", {
        orderId: order.id,
        outcome: "success",
      })
    );
    const simPayload = (await simRes.json()) as {
      orderId: string;
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    };
    const verifyRes = await verifyPaymentPost(
      jsonRequest("http://localhost:3000/api/payments/verify", simPayload)
    );
    expect(verifyRes.status).toBe(200);

    // Server actions now succeed cleanly
    const gradeResult = await submitChallengeResponseAction({
      stationId: "L2-S01",
      submission: {
        interactionType: "PROMPT_BUILDER",
        orderedBlockIds: [
          "l2_s01_role",
          "l2_s01_audience",
          "l2_s01_boundary",
          "l2_s01_format",
        ],
      },
    });
    expect(gradeResult.scoreAwarded).toBe(10);
    expect(gradeResult.passed).toBe(true);

    const triageStep = await advanceTriageStepAction({
      stationId: "L2-S07",
      currentNodeId: "l2_s07_entry",
      edgeId: "l2_s07_e_safe_back",
    });
    expect(triageStep.isTerminal).toBe(false);

    // Verify history endpoint & cross-user receipt isolation
    const histRes = await historyGet();
    expect(histRes.status).toBe(200);
    const histJson = (await histRes.json()) as {
      unlockedLevels: string[];
      orders: Array<{ order: { id: string; levelCode: string } }>;
    };
    expect(histJson.unlockedLevels).toEqual(["L2"]);
    expect(histJson.orders[0]?.order.id).toBe(order.id);

    const repo = getPaymentRepository();
    expect(await repo.getOrderByIdForUser("other-student-999", order.id)).toBeNull();

    // Refund revocation re-locks server actions immediately
    const refundBody = JSON.stringify({
      event: "refund.processed",
      payload: {
        refund: {
          entity: {
            id: "rfnd_l2_gate",
            payment_id: simPayload.razorpayPaymentId,
            amount: 6100,
            status: "processed",
          },
        },
      },
    });
    const refundSig = computeRazorpayWebhookSignature(
      refundBody,
      SANDBOX_RAZORPAY_DEFAULTS.webhookSecret
    );
    await webhookPost(
      new Request("http://localhost:3000/api/payments/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": refundSig,
          "x-razorpay-event-id": "evt_l2_refund_gate",
        },
        body: refundBody,
      })
    );

    await expect(
      submitChallengeResponseAction({
        stationId: "L2-S01",
        submission: {
          interactionType: "PROMPT_BUILDER",
          orderedBlockIds: [
            "l2_s01_role",
            "l2_s01_audience",
            "l2_s01_boundary",
            "l2_s01_format",
          ],
        },
      })
    ).rejects.toThrow(/LEVEL_LOCKED/);
  });

  it("renders itemized INR + 18% GST totals in CheckoutClient and keeps server payment secrets isolated from client code", async () => {
    const user = userEvent.setup();

    render(
      React.createElement(CheckoutClient, {
        initialLevelCode: "L1",
        initialUnlockedLevels: [],
        actor: SANDBOX_DEFAULT_ACTOR,
        isSandboxMode: true,
        supplierName: "AVEERANEX (OPC) PRIVATE LIMITED",
        supplierGstin: "GSTIN Allocation Pending (India)",
        sacCode: "999293",
      })
    );

    expect(screen.getByTestId("checkout-base-inr")).toHaveTextContent("₹10.17");
    expect(screen.getByTestId("checkout-gst-inr")).toHaveTextContent("₹1.83");
    expect(screen.getByTestId("checkout-total-inr")).toHaveTextContent(
      "₹12"
    );
    expect(
      screen.getByRole("button", { name: /Pay ₹12 via Razorpay/i })
    ).toBeInTheDocument();

    const btnForm = screen.getByTestId("razorpay-payment-button-form");
    let rzpScript = btnForm.querySelector("script");
    expect(rzpScript).not.toBeNull();
    expect(rzpScript?.getAttribute("src")).toBe(
      "https://checkout.razorpay.com/v1/payment-button.js"
    );
    expect(rzpScript?.getAttribute("data-payment_button_id")).toBe(
      "pl_UDxpYvP2y0tWLW"
    );
    expect(rzpScript?.getAttribute("data-prefill.amount.amount")).toBe("12");

    await user.click(
      screen.getByRole("button", { name: /L5 · Responsible AI Integrator/i })
    );
    expect(screen.getByTestId("checkout-base-inr")).toHaveTextContent("₹838.98");
    expect(screen.getByTestId("checkout-gst-inr")).toHaveTextContent(
      "₹151.02"
    );
    expect(screen.getByTestId("checkout-total-inr")).toHaveTextContent(
      "₹990"
    );
    rzpScript = btnForm.querySelector("script");
    expect(rzpScript?.getAttribute("data-prefill.amount.amount")).toBe("990");

    await user.click(screen.getByTestId("checkout-select-all-package"));
    expect(screen.getByTestId("checkout-base-inr")).toHaveTextContent("₹1,317.80");
    expect(screen.getByTestId("checkout-gst-inr")).toHaveTextContent(
      "₹237.20"
    );
    expect(screen.getByTestId("checkout-total-inr")).toHaveTextContent(
      "₹1,555"
    );
    rzpScript = btnForm.querySelector("script");
    expect(rzpScript?.getAttribute("data-prefill.amount.amount")).toBe("1555");

    const root = process.cwd();
    const clientCandidates = [
      ...collectTsFiles(path.join(root, "src", "components")),
      ...collectTsFiles(path.join(root, "src", "app")),
    ];

    for (const filePath of clientCandidates) {
      const content = fs.readFileSync(filePath, "utf8");
      if (content.includes('"use client"') || content.includes("'use client'")) {
        for (const forbidden of [
          "@/lib/payments/config",
          "@/lib/payments/razorpay",
          "@/lib/payments/store",
          "@/lib/payments/gating",
        ]) {
          expect(
            content,
            `Client file imported server payment module (${forbidden}): ${filePath}`
          ).not.toContain(forbidden);
        }
      }
    }
  });

  it("supports full 5-level package (ALL) checkout, 5-level unlock, duplicate rejection, and full refund revocation", async () => {
    const orderRes = await createOrderPost(
      jsonRequest("http://localhost:3000/api/payments/orders", {
        levelCode: "ALL",
      })
    );
    expect(orderRes.status).toBe(201);
    const { order } = (await orderRes.json()) as {
      order: {
        id: string;
        levelCode: string;
        baseAmountPaise: number;
        gstAmountPaise: number;
        totalAmountPaise: number;
        receiptNumber: string;
      };
    };

    expect(order.levelCode).toBe("ALL");
    expect(order.baseAmountPaise).toBe(131780);
    expect(order.gstAmountPaise).toBe(23720);
    expect(order.totalAmountPaise).toBe(155500);
    expect(order.receiptNumber).toMatch(/^AVNX-DWC-\d{8}-ALL-/);

    const simRes = await sandboxCompletePost(
      jsonRequest("http://localhost:3000/api/payments/sandbox/complete", {
        orderId: order.id,
        outcome: "success",
      })
    );
    const simPayload = (await simRes.json()) as {
      orderId: string;
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    };

    const verifyRes = await verifyPaymentPost(
      jsonRequest("http://localhost:3000/api/payments/verify", simPayload)
    );
    expect(verifyRes.status).toBe(200);
    const verifyJson = (await verifyRes.json()) as {
      verified: boolean;
      unlockedLevels: string[];
    };
    expect(verifyJson.verified).toBe(true);
    expect(verifyJson.unlockedLevels).toEqual(["L1", "L2", "L3", "L4", "L5"]);

    const histRes = await historyGet();
    const histJson = (await histRes.json()) as {
      unlockedLevels: string[];
    };
    expect(histJson.unlockedLevels).toEqual(["L1", "L2", "L3", "L4", "L5"]);

    const dupAllRes = await createOrderPost(
      jsonRequest("http://localhost:3000/api/payments/orders", {
        levelCode: "ALL",
      })
    );
    expect(dupAllRes.status).toBe(409);

    const refundBody = JSON.stringify({
      event: "refund.processed",
      payload: {
        refund: {
          entity: {
            id: "rfnd_all_package",
            payment_id: simPayload.razorpayPaymentId,
            amount: 155500,
            status: "processed",
          },
        },
      },
    });
    const refundSig = computeRazorpayWebhookSignature(
      refundBody,
      SANDBOX_RAZORPAY_DEFAULTS.webhookSecret
    );
    await webhookPost(
      new Request("http://localhost:3000/api/payments/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": refundSig,
          "x-razorpay-event-id": "evt_all_pkg_refund",
        },
        body: refundBody,
      })
    );

    const histAfterRefund = await (await historyGet()).json();
    expect(histAfterRefund.unlockedLevels).toEqual([]);
  });
});
