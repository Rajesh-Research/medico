// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";
import {
  ALL_PROMPT_CASES,
  ALL_PROMPT_LABS,
  DESCRIPTIVE_STATS_PROMPTS,
  FEATURED_STATIC_SIMULATIONS,
  getStaticSimulationForCase,
  GRAPH_VISUALIZATION_PROMPTS,
  PROMPT_COURSE_ALL_PACKAGE,
  PROMPT_COURSE_LEVELS,
  PROMPT_COURSE_META,
  PROMPT_MODULES,
  STATISTICAL_MODEL_PROMPTS,
} from "@/data/courses/prompt-engineering";
import {
  getAuthoritativeCoursePrice,
  resetSandboxCoursePaymentStore,
} from "@/lib/courses/payments";
import {
  computeRazorpayPaymentSignature,
  computeRazorpayWebhookSignature,
} from "@/lib/payments/razorpay";
import { SANDBOX_RAZORPAY_DEFAULTS } from "@/lib/payments/config";
import { POST as createCourseOrder } from "@/app/api/courses/prompt-engineering/checkout/order/route";
import { POST as verifyCoursePayment } from "@/app/api/courses/prompt-engineering/checkout/verify/route";
import { GET as downloadCoursePdf } from "@/app/api/courses/prompt-engineering/[levelCode]/pdf/route";
import { POST as razorpayWebhook } from "@/app/api/payments/webhook/route";

describe("Prompt Engineering for Medicos Course (Static + Razorpay + PDF)", () => {
  beforeEach(() => {
    resetSandboxCoursePaymentStore();
  });

  it("contains exact 4 levels, pricing invariants (PE1 Mod1 Free + Mod2 ₹49 / 99 / 299 / 499), 6 modules, 150 cases, and 48 labs", () => {
    expect(PROMPT_COURSE_LEVELS).toHaveLength(4);
    expect(PROMPT_MODULES).toHaveLength(6);
    expect(ALL_PROMPT_CASES).toHaveLength(150);
    expect(ALL_PROMPT_LABS).toHaveLength(48);
    expect(Object.keys(FEATURED_STATIC_SIMULATIONS)).toHaveLength(32);
    expect(DESCRIPTIVE_STATS_PROMPTS).toHaveLength(6);
    expect(STATISTICAL_MODEL_PROMPTS).toHaveLength(10);
    expect(GRAPH_VISUALIZATION_PROMPTS).toHaveLength(20);
    const graphNames = GRAPH_VISUALIZATION_PROMPTS.map((g) => g.name.toLowerCase());
    expect(graphNames.some((n) => n.includes("bar chart"))).toBe(true);
    expect(graphNames.some((n) => n.includes("box plot"))).toBe(true);
    expect(graphNames.some((n) => n.includes("line graph"))).toBe(true);
    expect(graphNames.some((n) => n.includes("histogram"))).toBe(true);
    expect(graphNames.some((n) => n.includes("kaplan"))).toBe(true);
    expect(graphNames.some((n) => n.includes("forest"))).toBe(true);
    expect(graphNames.some((n) => n.includes("roc"))).toBe(true);

    const [pe1, pe2, pe3, pe4] = PROMPT_COURSE_LEVELS;
    expect(pe1.freeModuleNumbers).toEqual([1]);
    expect(pe1.paidModuleNumbers).toEqual([2]);

    for (const [lvl, expectedInr] of [
      [pe1, 49],
      [pe2, 99],
      [pe3, 299],
      [pe4, 499],
    ] as const) {
      expect(lvl.isFree).toBe(false);
      expect(lvl.priceRupees).toBe(expectedInr);
      expect(lvl.price).not.toBeNull();
      expect(lvl.price!.totalRupees).toBe(expectedInr);
      expect(lvl.price!.basePaise + lvl.price!.gstPaise).toBe(
        lvl.price!.totalPaise
      );
    }

    expect(getAuthoritativeCoursePrice("PE1").totalAmountPaise).toBe(4900);

    // Every single one of the 150 cases resolves to a valid static simulation
    for (const c of ALL_PROMPT_CASES) {
      const sim = getStaticSimulationForCase(c);
      expect(sim.engineeredTokens).toBeLessThan(sim.weakTokens);
      expect(sim.engineeredResponse.length).toBeGreaterThan(20);
      expect(sim.verificationChecks.length).toBeGreaterThan(0);
    }
  });

  it("contains zero banned clinical certification phrases across course content", () => {
    const banned = [
      "Certified Digital Doctor",
      "Licensed AI Doctor",
      "AI-Certified Physician",
      "Clinically Certified AI Practitioner",
      "Medical Competency Certified",
    ];
    const corpus = JSON.stringify({
      meta: PROMPT_COURSE_META,
      levels: PROMPT_COURSE_LEVELS,
      modules: PROMPT_MODULES,
      cases: ALL_PROMPT_CASES,
      labs: ALL_PROMPT_LABS,
      featured: FEATURED_STATIC_SIMULATIONS,
      descriptiveStats: DESCRIPTIVE_STATS_PROMPTS,
      statisticalModels: STATISTICAL_MODEL_PROMPTS,
      graphs: GRAPH_VISUALIZATION_PROMPTS,
    }).toLowerCase();

    for (const phrase of banned) {
      expect(corpus).not.toContain(phrase.toLowerCase());
    }
  });

  it("allows free PE1 Module 1 PDF, gates PE1 Module 2 (₹49) and PE2 (₹99) until verified HMAC payment, and supports webhook unlock/refund for PE3", async () => {
    // 1. PE1 Module 1 (Free) PDF works immediately with %PDF- signature
    const pe1Mod1Res = await downloadCoursePdf(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/PE1/pdf?module=1&download=1"
      ),
      { params: Promise.resolve({ levelCode: "PE1" }) }
    );
    expect(pe1Mod1Res.status).toBe(200);
    expect(pe1Mod1Res.headers.get("content-type")).toContain("application/pdf");
    const pe1Bytes = new Uint8Array(await pe1Mod1Res.arrayBuffer());
    expect(Buffer.from(pe1Bytes.subarray(0, 5)).toString("latin1")).toBe("%PDF-");

    // 1b. PE1 Module 2 PDF is locked until ₹49 payment
    const pe1Mod2LockedRes = await downloadCoursePdf(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/PE1/pdf?module=2"
      ),
      { params: Promise.resolve({ levelCode: "PE1" }) }
    );
    expect(pe1Mod2LockedRes.status).toBe(403);
    expect(((await pe1Mod2LockedRes.json()) as { error: string }).error).toBe(
      "COURSE_LEVEL_LOCKED"
    );

    // 1c. Create ₹49 PE1 Module 2 order & verify valid HMAC unlocks Module 2 PDF
    const pe1OrderRes = await createCourseOrder(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/order",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            levelCode: "PE1",
            billingName: "Dr. Tapaswi S",
            billingState: "Karnataka",
          }),
        }
      )
    );
    expect(pe1OrderRes.status).toBe(201);
    const pe1OrderPayload = (await pe1OrderRes.json()) as {
      order: { id: string; totalAmountPaise: number; razorpayOrderId: string };
    };
    expect(pe1OrderPayload.order.totalAmountPaise).toBe(4900);

    const pe1PayId = "pay_pe1_mod2_001";
    const pe1ValidSig = computeRazorpayPaymentSignature(
      pe1OrderPayload.order.razorpayOrderId,
      pe1PayId,
      SANDBOX_RAZORPAY_DEFAULTS.keySecret
    );
    const pe1VerifyRes = await verifyCoursePayment(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/verify",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: pe1OrderPayload.order.id,
            razorpayOrderId: pe1OrderPayload.order.razorpayOrderId,
            razorpayPaymentId: pe1PayId,
            razorpaySignature: pe1ValidSig,
          }),
        }
      )
    );
    expect(pe1VerifyRes.status).toBe(200);

    const pe1Mod2UnlockedRes = await downloadCoursePdf(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/PE1/pdf?module=2"
      ),
      { params: Promise.resolve({ levelCode: "PE1" }) }
    );
    expect(pe1Mod2UnlockedRes.status).toBe(200);
    const pe1Mod2Bytes = new Uint8Array(await pe1Mod2UnlockedRes.arrayBuffer());
    expect(Buffer.from(pe1Mod2Bytes.subarray(0, 5)).toString("latin1")).toBe("%PDF-");

    // 2. PE2 PDF is strictly locked before payment
    const pe2LockedRes = await downloadCoursePdf(
      new Request("http://localhost:3000/api/courses/prompt-engineering/PE2/pdf"),
      { params: Promise.resolve({ levelCode: "PE2" }) }
    );
    expect(pe2LockedRes.status).toBe(403);
    const lockedJson = (await pe2LockedRes.json()) as { error: string };
    expect(lockedJson.error).toBe("COURSE_LEVEL_LOCKED");

    // 3. Create authoritative PE2 order (₹99 = 9900 paise)
    const orderRes = await createCourseOrder(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/order",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            levelCode: "PE2",
            billingName: "Dr. Tapaswi S",
            billingState: "Karnataka",
          }),
        }
      )
    );
    expect(orderRes.status).toBe(201);
    const orderPayload = (await orderRes.json()) as {
      order: { id: string; totalAmountPaise: number; razorpayOrderId: string };
    };
    expect(orderPayload.order.totalAmountPaise).toBe(9900);

    // 4. Tampered HMAC signature is rejected and keeps PE2 locked
    const fakePayId = "pay_pe_test_001";
    const validSig = computeRazorpayPaymentSignature(
      orderPayload.order.razorpayOrderId,
      fakePayId,
      SANDBOX_RAZORPAY_DEFAULTS.keySecret
    );
    const badSig = `${validSig[0] === "a" ? "b" : "a"}${validSig.slice(1)}`;

    const badVerifyRes = await verifyCoursePayment(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/verify",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: orderPayload.order.id,
            razorpayOrderId: orderPayload.order.razorpayOrderId,
            razorpayPaymentId: fakePayId,
            razorpaySignature: badSig,
          }),
        }
      )
    );
    expect(badVerifyRes.status).toBe(400);

    // 5. Valid HMAC signature unlocks PE2 and enables PDF download
    const okVerifyRes = await verifyCoursePayment(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/verify",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: orderPayload.order.id,
            razorpayOrderId: orderPayload.order.razorpayOrderId,
            razorpayPaymentId: fakePayId,
            razorpaySignature: validSig,
          }),
        }
      )
    );
    expect(okVerifyRes.status).toBe(200);
    const okJson = (await okVerifyRes.json()) as {
      verified: boolean;
      unlockedLevel: string;
    };
    expect(okJson.verified).toBe(true);
    expect(okJson.unlockedLevel).toBe("PE2");

    const pe2UnlockedRes = await downloadCoursePdf(
      new Request("http://localhost:3000/api/courses/prompt-engineering/PE2/pdf"),
      { params: Promise.resolve({ levelCode: "PE2" }) }
    );
    expect(pe2UnlockedRes.status).toBe(200);
    const pe2Bytes = new Uint8Array(await pe2UnlockedRes.arrayBuffer());
    expect(Buffer.from(pe2Bytes.subarray(0, 5)).toString("latin1")).toBe("%PDF-");

    // 6. Existing Razorpay webhook handles PE3 (₹299) payment.captured idempotently + refund.processed revocation
    const pe3OrderRes = await createCourseOrder(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/order",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ levelCode: "PE3" }),
        }
      )
    );
    const pe3Data = (await pe3OrderRes.json()) as {
      order: { id: string; razorpayOrderId: string; totalAmountPaise: number };
    };
    expect(pe3Data.order.totalAmountPaise).toBe(29900);

    const captureBody = JSON.stringify({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_pe3_wh_001",
            order_id: pe3Data.order.razorpayOrderId,
            amount: 29900,
            currency: "INR",
            status: "captured",
            method: "upi",
          },
        },
      },
    });
    const captureSig = computeRazorpayWebhookSignature(
      captureBody,
      SANDBOX_RAZORPAY_DEFAULTS.webhookSecret
    );

    const wh1 = await razorpayWebhook(
      new Request("http://localhost:3000/api/payments/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": captureSig,
          "x-razorpay-event-id": "evt_pe3_cap_001",
        },
        body: captureBody,
      })
    );
    expect(wh1.status).toBe(200);
    expect(((await wh1.json()) as { status: string }).status).toBe("unlocked");

    // Replay returns duplicate_ignored
    const whReplay = await razorpayWebhook(
      new Request("http://localhost:3000/api/payments/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": captureSig,
          "x-razorpay-event-id": "evt_pe3_cap_001",
        },
        body: captureBody,
      })
    );
    expect(((await whReplay.json()) as { idempotentReplay: boolean }).idempotentReplay).toBe(
      true
    );

    // PE3 PDF now accessible
    const pe3PdfOpen = await downloadCoursePdf(
      new Request("http://localhost:3000/api/courses/prompt-engineering/PE3/pdf"),
      { params: Promise.resolve({ levelCode: "PE3" }) }
    );
    expect(pe3PdfOpen.status).toBe(200);

    // Refund webhook revokes PE3 access
    const refundBody = JSON.stringify({
      event: "refund.processed",
      payload: {
        refund: {
          entity: {
            id: "rfnd_pe3_001",
            payment_id: "pay_pe3_wh_001",
            amount: 29900,
            status: "processed",
          },
        },
      },
    });
    const refundSig = computeRazorpayWebhookSignature(
      refundBody,
      SANDBOX_RAZORPAY_DEFAULTS.webhookSecret
    );
    const whRefund = await razorpayWebhook(
      new Request("http://localhost:3000/api/payments/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": refundSig,
          "x-razorpay-event-id": "evt_pe3_ref_001",
        },
        body: refundBody,
      })
    );
    expect(((await whRefund.json()) as { status: string }).status).toBe(
      "refunded_and_revoked"
    );

    const pe3PdfAfterRefund = await downloadCoursePdf(
      new Request("http://localhost:3000/api/courses/prompt-engineering/PE3/pdf"),
      { params: Promise.resolve({ levelCode: "PE3" }) }
    );
    expect(pe3PdfAfterRefund.status).toBe(403);
  });

  it("gates PE4 (₹499) PDF until verified HMAC payment and renders the Level 4 Stats & 20 Graphs PDF cleanly", async () => {
    const lockedRes = await downloadCoursePdf(
      new Request("http://localhost:3000/api/courses/prompt-engineering/PE4/pdf"),
      { params: Promise.resolve({ levelCode: "PE4" }) }
    );
    expect(lockedRes.status).toBe(403);
    expect(((await lockedRes.json()) as { error: string }).error).toBe(
      "COURSE_LEVEL_LOCKED"
    );

    const orderRes = await createCourseOrder(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/order",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            levelCode: "PE4",
            billingName: "Dr. Tapaswi S",
            billingState: "Karnataka",
          }),
        }
      )
    );
    expect(orderRes.status).toBe(201);
    const orderPayload = (await orderRes.json()) as {
      order: { id: string; razorpayOrderId: string; totalAmountPaise: number };
    };
    expect(orderPayload.order.totalAmountPaise).toBe(49900);

    const payId = "pay_pe4_stats_001";
    const validSig = computeRazorpayPaymentSignature(
      orderPayload.order.razorpayOrderId,
      payId,
      SANDBOX_RAZORPAY_DEFAULTS.keySecret
    );
    const verifyRes = await verifyCoursePayment(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/verify",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: orderPayload.order.id,
            razorpayOrderId: orderPayload.order.razorpayOrderId,
            razorpayPaymentId: payId,
            razorpaySignature: validSig,
          }),
        }
      )
    );
    expect(verifyRes.status).toBe(200);

    const pdfRes = await downloadCoursePdf(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/PE4/pdf?download=1"
      ),
      { params: Promise.resolve({ levelCode: "PE4" }) }
    );
    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers.get("content-type")).toContain("application/pdf");
    const pdfBytes = new Uint8Array(await pdfRes.arrayBuffer());
    expect(Buffer.from(pdfBytes.subarray(0, 5)).toString("latin1")).toBe("%PDF-");
    expect(pdfBytes.byteLength).toBeGreaterThan(10000);
  });

  it("unlocks all 4 levels via the ₹799 Entire Course Package (ALL), blocks duplicates, and revokes all 4 on refund webhook", async () => {
    expect(PROMPT_COURSE_ALL_PACKAGE.price.totalPaise).toBe(79900);
    expect(PROMPT_COURSE_ALL_PACKAGE.price.basePaise).toBe(67712);
    expect(PROMPT_COURSE_ALL_PACKAGE.price.gstPaise).toBe(12188);
    expect(PROMPT_COURSE_ALL_PACKAGE.savingsRupees).toBe(147);

    // 1. Create ₹799 ALL package order
    const orderRes = await createCourseOrder(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/order",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            levelCode: "ALL",
            billingName: "Dr. Tapaswi S",
            billingState: "Karnataka",
          }),
        }
      )
    );
    expect(orderRes.status).toBe(201);
    const { order } = (await orderRes.json()) as {
      order: { id: string; razorpayOrderId: string; totalAmountPaise: number; sku: string };
    };
    expect(order.totalAmountPaise).toBe(79900);
    expect(order.sku).toBe("PE_COURSE_ALL_PACKAGE");

    // 2. Reject tampered signature
    const payId = "pay_pe_all_799_001";
    const validSig = computeRazorpayPaymentSignature(
      order.razorpayOrderId,
      payId,
      SANDBOX_RAZORPAY_DEFAULTS.keySecret
    );
    const badSig = `${validSig[0] === "a" ? "b" : "a"}${validSig.slice(1)}`;
    const badRes = await verifyCoursePayment(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/verify",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: order.id,
            razorpayOrderId: order.razorpayOrderId,
            razorpayPaymentId: payId,
            razorpaySignature: badSig,
          }),
        }
      )
    );
    expect(badRes.status).toBe(400);

    // 3. Valid HMAC unlocks PE1–PE4
    const okRes = await verifyCoursePayment(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/verify",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: order.id,
            razorpayOrderId: order.razorpayOrderId,
            razorpayPaymentId: payId,
            razorpaySignature: validSig,
          }),
        }
      )
    );
    expect(okRes.status).toBe(200);
    const okJson = (await okRes.json()) as {
      unlockedLevel: string;
      unlockedLevels: string[];
    };
    expect(okJson.unlockedLevel).toBe("ALL");
    expect(okJson.unlockedLevels).toEqual(["PE1", "PE2", "PE3", "PE4"]);

    // 4. Both PE1 Mod 2 and PE4 PDFs now return 200 %PDF-
    const pe1Mod2Res = await downloadCoursePdf(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/PE1/pdf?module=2"
      ),
      { params: Promise.resolve({ levelCode: "PE1" }) }
    );
    expect(pe1Mod2Res.status).toBe(200);
    expect(
      Buffer.from(new Uint8Array(await pe1Mod2Res.arrayBuffer()).subarray(0, 5)).toString("latin1")
    ).toBe("%PDF-");

    const pe4Res = await downloadCoursePdf(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/PE4/pdf"
      ),
      { params: Promise.resolve({ levelCode: "PE4" }) }
    );
    expect(pe4Res.status).toBe(200);
    expect(
      Buffer.from(new Uint8Array(await pe4Res.arrayBuffer()).subarray(0, 5)).toString("latin1")
    ).toBe("%PDF-");

    // 5. Duplicate ALL order returns 409
    const dupOrderRes = await createCourseOrder(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/checkout/order",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ levelCode: "ALL" }),
        }
      )
    );
    expect(dupOrderRes.status).toBe(409);

    // 6. Refund webhook revokes all 4 levels
    const refundBody = JSON.stringify({
      event: "refund.processed",
      payload: {
        refund: {
          entity: {
            id: "rfnd_pe_all_001",
            payment_id: payId,
            amount: 79900,
            status: "processed",
          },
        },
      },
    });
    const refundSig = computeRazorpayWebhookSignature(
      refundBody,
      SANDBOX_RAZORPAY_DEFAULTS.webhookSecret
    );
    const whRefund = await razorpayWebhook(
      new Request("http://localhost:3000/api/payments/webhook", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": refundSig,
          "x-razorpay-event-id": "evt_pe_all_ref_001",
        },
        body: refundBody,
      })
    );
    expect(((await whRefund.json()) as { status: string }).status).toBe(
      "refunded_and_revoked"
    );

    const pe4AfterRefund = await downloadCoursePdf(
      new Request(
        "http://localhost:3000/api/courses/prompt-engineering/PE4/pdf"
      ),
      { params: Promise.resolve({ levelCode: "PE4" }) }
    );
    expect(pe4AfterRefund.status).toBe(403);
  });
});
