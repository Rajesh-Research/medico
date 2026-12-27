import { expect, test } from "@playwright/test";

test.describe.serial("AVEERANEX AI-Ready Medico 2030 Full Platform E2E", () => {
  test("1. Auth forms, brand taglines, 18% GST pricing schedule, and compliance boundaries", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: "AI-Ready Medico 2030" })
    ).toBeVisible();
    await expect(
      page
        .getByText(
          "Doctors in the Age of AI - AI Awareness and Future Readiness"
        )
        .first()
    ).toBeVisible();
    await expect(
      page
        .getByRole("main")
        .getByText(
          "Preparing Medicos for the Digital Healthcare World of 2030."
        )
    ).toBeVisible();
    await expect(page.getByText(/Digital White Coat/i)).toHaveCount(0);
    await expect(
      page.getByText("WHY SHOULD TECHIES HAVE ALL THE FUN?")
    ).toHaveCount(0);
    await expect(page.getByText("01 /")).toHaveCount(0);
    await expect(
      page.locator("header").getByRole("link", { name: "Passport" })
    ).toHaveCount(0);
    await expect(
      page.getByText(/Non-Clinical Educational Scope Notice/i)
    ).toBeVisible();

    await page.goto("/pricing");
    await expect(
      page.getByRole("heading", { name: "Simple, One-Time Level Unlocks" })
    ).toBeVisible();
    await expect(page.getByText("₹12").first()).toBeVisible();
    await expect(page.getByText("₹990").first()).toBeVisible();
    await expect(
      page.getByText("AI-Ready Medico 2030 - 5 Levels")
    ).toBeVisible();
    await expect(page.getByText("₹1,555")).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Unlock Entire Package/i })
    ).toHaveAttribute("href", "/checkout?level=ALL");

    await page.goto("/login");
    await page.getByRole("button", { name: /Sign In/i }).click();
    await expect(
      page.getByText(/Enter a valid email address and password/i)
    ).toBeVisible();
    await page.getByTestId("forgot-password-toggle").click();
    await expect(
      page.getByRole("button", { name: /Send Reset Link/i })
    ).toBeVisible();

    await page.goto("/register");
    await page.getByRole("button", { name: /Create Account/i }).click();
    await expect(
      page.getByText(/Please review the highlighted registration fields/i)
    ).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("2 & 3. Strict unlock gating, Razorpay sandbox tamper rejection, L1 checkout, GST receipt, and 2D/3D Hospital L1-S01 grading", async ({
    page,
  }) => {
    test.setTimeout(240_000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    // Step A: L1 starts locked on /hospital -> clicking L1 portal triggers gate modal
    await page.goto("/hospital");
    await page.getByRole("button", { name: /AI Discovery Lab/i }).click();
    await expect(page.getByText("L1 Locked")).toBeVisible();
    await expect(page.getByText("One-Time Unlock · No Subscription")).toBeVisible();

    await page
      .getByRole("link", { name: /Unlock L1 via Razorpay \(₹12\)/i })
      .click();
    await expect(page).toHaveURL(/\/checkout\?level=L1/);
    await expect(
      page.getByTestId("razorpay-payment-button-form")
    ).toBeVisible();

    // Step B: Verify tampered signature rejection leaves L1 locked
    await page.getByRole("button", { name: /Pay ₹12 via Razorpay/i }).click();
    await page
      .getByRole("button", { name: /Test Tampered Signature/i })
      .click();
    await expect(
      page.getByTestId("checkout-error-banner")
    ).toContainText("Payment signature verification failed. Level remains locked.");

    // Step C: Complete valid HMAC-SHA256 payment
    await page.getByRole("button", { name: /Pay ₹12 via Razorpay/i }).click();
    await page
      .getByRole("button", {
        name: /Complete Verified Test Payment \(Valid HMAC-SHA256\)/i,
      })
      .click();
    await expect(page.getByTestId("checkout-verified-banner")).toContainText(
      "Payment Verified & L1 Unlocked!"
    );

    // Step D: Check GST Tax Receipt & /payments ledger
    await page.getByRole("link", { name: /View GST Receipt/i }).click();
    await expect(page).toHaveURL(/\/payments\/receipt\//);
    await expect(
      page.getByText("AVEERANEX (OPC) PRIVATE LIMITED").first()
    ).toBeVisible();
    await expect(page.getByText("HMAC-SHA256 Verified")).toBeVisible();
    await expect(page.getByText("₹12").first()).toBeVisible();

    await page.goto("/payments");
    await expect(page.getByTestId("payments-unlocked-count")).toHaveText("1 / 5");
    await expect(page.getByTestId("payments-total-paid")).toHaveText("₹12");

    // Step E: Return to /hospital, verify crisp 3D canvas & zero WebGL shader errors across modes & themes, enter unlocked L1, and pass L1-S01
    const consoleErrors: string[] = [];
    const onConsole = (msg: { type: () => string; text: () => string }) => {
      if (msg.type() === "error" || msg.text().includes("Shader Error")) {
        consoleErrors.push(msg.text());
      }
    };
    page.on("console", onConsole);

    await page.goto("/hospital");
    const canvasLocator = page.locator("canvas");
    await expect(canvasLocator).toHaveCount(1);
    const canvasBox = await canvasLocator.boundingBox();
    expect(canvasBox?.width ?? 0).toBeGreaterThan(300);
    expect(canvasBox?.height ?? 0).toBeGreaterThan(300);
    await expect(page.getByText("Switched to 2D Accessible View")).toHaveCount(0);

    await page.getByRole("button", { name: "Battery Saver 3D" }).click();
    await expect(canvasLocator).toHaveCount(1);
    await page.getByRole("button", { name: "High 3D" }).click();
    await expect(canvasLocator).toHaveCount(1);

    const themeSlicer = page.getByTestId("hospital-theme-slicer");
    await expect(themeSlicer).toBeVisible();
    await themeSlicer.getByRole("button", { name: "Mixed" }).click();
    await expect(
      themeSlicer.getByRole("button", { name: "Mixed" })
    ).toHaveAttribute("aria-pressed", "true");
    await themeSlicer.getByRole("button", { name: "White" }).click();
    await expect(
      themeSlicer.getByRole("button", { name: "White" })
    ).toHaveAttribute("aria-pressed", "true");
    await themeSlicer.getByRole("button", { name: "Dark" }).click();

    await page.getByRole("button", { name: "2D Accessible" }).click();
    await expect(page.locator("canvas")).toHaveCount(0);

    await page.getByRole("button", { name: /Enter AI Discovery Lab/i }).click();
    await expect(
      page.getByText("AI Discovery Lab — Connected Conduit Map")
    ).toBeVisible();

    await page
      .getByRole("button", { name: /L1-S01.*How AI Makes Up Facts/i })
      .click();
    await expect(page.getByTestId("station-scenario-card")).toBeVisible();
    await page
      .getByRole("button", { name: /Statement 2 · Oxygen Pump Percentage/i })
      .click();
    await page
      .getByRole("button", { name: /Statement 4 · Air Sac Valve/i })
      .click();
    await page.getByRole("button", { name: /Submit Answer/i }).click();

    await expect(page.getByText("Station Passed")).toBeVisible();
    await expect(page.getByText("10 / 10 pts")).toBeVisible();
    await expect(page.getByText(/L1 Score: 10\/100/i)).toBeVisible();

    // Verify 3D canvas remounts cleanly when switching back to High 3D (and also in ?adminPreview=1)
    await page.getByRole("button", { name: "High 3D" }).click();
    await expect(page.getByTestId("fullscreen-question-view")).toBeVisible();
    await expect(page.getByTestId("station-scenario-card")).toBeVisible();
    await page.getByRole("button", { name: /3D Room View/i }).click();
    await expect(page.locator("canvas")).toHaveCount(1);

    await page.goto("/hospital?adminPreview=1");
    await expect(page.locator("canvas")).toHaveCount(1);
    const adminCanvasBox = await page.locator("canvas").boundingBox();
    expect(adminCanvasBox?.width ?? 0).toBeGreaterThan(300);
    expect(adminCanvasBox?.height ?? 0).toBeGreaterThan(300);
    await expect(page.getByText("Switched to 2D Accessible View")).toHaveCount(0);
    // Enter L1 from Lobby in 3D mode -> full-screen question view opens immediately with Scenario card
    await page.getByRole("button", { name: /AI Discovery Lab/i }).click();
    await expect(page.getByTestId("fullscreen-question-view")).toBeVisible();
    await expect(page.getByTestId("station-scenario-card")).toBeVisible();
    await page.getByRole("button", { name: /3D Room View/i }).click();
    await expect(page.getByTestId("fullscreen-question-view")).toHaveCount(0);

    page.off("console", onConsole);
    expect(consoleErrors).toEqual([]);
    expect(errors).toEqual([]);
  });

  test("4. Dashboard crests, SVG/PDF exports, private-by-default Passport, and public /verify", async ({
    page,
  }) => {
    await page.goto("/dashboard");
    await expect(
      page.getByText(/Private progression with zero rankings or leaderboards/i)
    ).toBeVisible();
    await expect(page.getByTestId("dashboard-passport-section")).toBeVisible();
    await expect(page.locator("canvas")).toHaveCount(1);

    // Export routes: standalone SVG + A4 PDF
    const svgRes = await page.request.get(
      "/api/credentials/AVNX-DWC-COAT-2026-DEMO00/badge.svg"
    );
    expect(svgRes.status()).toBe(200);
    expect(svgRes.headers()["content-type"]).toContain("image/svg+xml");
    const svgBody = await svgRes.text();
    expect(svgBody).toContain("<svg");
    expect(svgBody).toContain("AVNX-DWC-COAT-2026-DEMO00");

    const pdfRes = await page.request.get(
      "/api/credentials/AVNX-DWC-COAT-2026-DEMO00/certificate"
    );
    expect(pdfRes.status()).toBe(200);
    expect(pdfRes.headers()["content-type"]).toContain("application/pdf");
    const pdfBuf = await pdfRes.body();
    expect(pdfBuf.subarray(0, 5).toString("latin1")).toBe("%PDF-");

    // Passport privacy enforcement: Private by default -> Toggle Public via /passport redirect -> Verify
    await page.goto("/passport/dwc-aarav-demo");
    await expect(page.getByTestId("passport-private-notice")).toContainText(
      "This Digital Skills Passport is Private"
    );

    await page.goto("/passport");
    await expect(page).toHaveURL(/\/dashboard/);
    await page.getByLabel(/Public Skills Passport/i).check();
    await page.getByRole("button", { name: /Save Passport Privacy/i }).click();
    await expect(page.getByTestId("passport-save-alert")).toContainText("public");

    await page.goto("/passport/dwc-aarav-demo");
    await expect(
      page.getByText("Dr. Tapaswi S").first()
    ).toBeVisible();
    await expect(page.locator("body")).not.toContainText("@aveeranex.com");

    // Public QR verification endpoints
    await page.goto("/verify/AVNX-DWC-COAT-2026-DEMO00");
    await expect(page.getByTestId("verify-valid-banner")).toContainText(
      "Verified Active Credential"
    );

    await page.goto("/verify/AVNX-DWC-L1-2026-REVOKED");
    await expect(page.getByTestId("verify-revoked-banner")).toContainText(
      "Credential Revoked"
    );

    await page.goto("/verify/AVNX-UNKNOWN-999");
    await expect(page.getByTestId("verify-not-found-banner")).toContainText(
      "Credential Not Found"
    );
  });

  test("5. Role-based /admin console workflow, pricing, badge revocation, audit logs, and RBAC denial", async ({
    page,
  }) => {
    await page.goto("/admin");
    await expect(page.getByTestId("admin-active-role-badge")).toContainText(
      "Super Admin"
    );
    await expect(
      page.getByText(/leaderboards and public rankings are permanently disabled/i)
    ).toBeVisible();

    // Content workflow: Draft -> Review -> Approved -> Published
    await page.getByRole("tab", { name: /Content Workflow/i }).click();
    await page.getByRole("button", { name: /L1-S02/i }).click();
    await page.getByLabel("Station Title").fill("L1-S02 E2E Updated Title");
    await page.getByTestId("admin-draft-save-btn").click();
    await expect(page.getByTestId("admin-workflow-status-badge")).toContainText(
      /DRAFT/i
    );

    await page.getByTestId("admin-review-notes").fill("E2E workflow audit");
    await page.getByRole("button", { name: /Submit for Review/i }).click();
    await expect(page.getByTestId("admin-workflow-status-badge")).toContainText(
      /REVIEW/i
    );

    await page.getByRole("button", { name: /Approve Content/i }).click();
    await expect(page.getByTestId("admin-workflow-status-badge")).toContainText(
      /APPROVED/i
    );

    await page.getByRole("button", { name: /Publish Live/i }).click();
    await expect(page.getByTestId("admin-workflow-status-badge")).toContainText(
      /PUBLISHED/i
    );

    // Pricing control update + Course Fee Schedule visibility
    await page.getByRole("tab", { name: /Pricing/i }).click();
    const bundleRow = page.getByTestId("pricing-row-BUNDLE_ALL_5");
    await bundleRow.getByRole("checkbox").check();
    await bundleRow.getByRole("button", { name: /Save BUNDLE_ALL_5/i }).click();
    await expect(page.getByTestId("admin-status-alert")).toContainText(
      "BUNDLE_ALL_5"
    );
    await expect(page.getByTestId("admin-course-pricing-card")).toBeVisible();
    await expect(page.getByTestId("admin-course-pricing-card")).toContainText(
      "ALL"
    );
    await expect(page.getByTestId("admin-course-pricing-card")).toContainText(
      "₹799"
    );

    // Courses tab: PE1–PE4 + ALL ₹799 fee details & Super Admin course grant/revoke dropdowns
    await page.getByRole("tab", { name: /^Courses$/i }).click();
    const courseLevelsTable = page.getByTestId("admin-course-levels-table");
    await expect(courseLevelsTable).toContainText("PE1");
    await expect(courseLevelsTable).toContainText("PE4");
    await expect(courseLevelsTable).toContainText("ALL");
    await expect(courseLevelsTable).toContainText("₹49");
    await expect(courseLevelsTable).toContainText("₹41.53");
    await expect(courseLevelsTable).toContainText("₹7.47");
    await expect(courseLevelsTable).toContainText("₹99");
    await expect(courseLevelsTable).toContainText("₹299");
    await expect(courseLevelsTable).toContainText("₹499");
    await expect(courseLevelsTable).toContainText("₹799");

    const accessCard = page.getByTestId("admin-course-access-card");
    await accessCard.getByLabel("Course Level").selectOption("PE3");
    await accessCard.getByLabel("Action").selectOption("grant");
    await accessCard.getByTestId("admin-course-unlock-btn").click();
    await expect(page.getByTestId("admin-status-alert")).toContainText(
      "Granted PE3"
    );
    await expect(
      page.getByTestId("admin-course-learners-table")
    ).toContainText("PE3");

    await accessCard.getByLabel("Action").selectOption("revoke");
    await accessCard.getByTestId("admin-course-unlock-btn").click();
    await expect(page.getByTestId("admin-status-alert")).toContainText(
      "Revoked PE3"
    );

    // Badge revocation reflects publicly on /verify/[credentialId]
    await page.getByRole("tab", { name: /Badge Revocation/i }).click();
    await page
      .getByTestId("badge-row-AVNX-DWC-L2-2026-DEMO02")
      .getByRole("button", { name: "Manage" })
      .click();
    await page.getByLabel(/Mandatory Audit Reason/i).fill("E2E revocation test");
    await page.getByRole("button", { name: /Revoke Credential/i }).click();
    await expect(page.getByTestId("admin-status-alert")).toContainText(
      "Revoked credential AVNX-DWC-L2-2026-DEMO02"
    );

    // User <-> Admin role toggle & Security password tab
    await page.getByRole("tab", { name: /Learners/i }).click();
    await page.getByTestId("admin-role-update-btn").click();
    await expect(page.getByTestId("admin-status-alert")).toContainText(
      "Updated user role to Admin"
    );
    await page.getByLabel("Assigned Role").selectOption("student");
    await page.getByTestId("admin-role-update-btn").click();
    await expect(page.getByTestId("admin-status-alert")).toContainText(
      "Updated user role to User"
    );

    await page.getByRole("tab", { name: /Security/i }).click();
    await expect(
      page.getByTestId("superadmin-password-save-btn")
    ).toBeVisible();
    await expect(page.getByText("kvrkkumar@gmail.com").first()).toBeVisible();
    await expect(page.getByText("info@aveeranex.com").first()).toBeVisible();
    await expect(page.getByText("aveeranex@gmail.com").first()).toBeVisible();

    // Audit log check
    await page.getByRole("tab", { name: /Audit Logs/i }).click();
    await expect(page.getByText("challenge.workflow.published").first()).toBeVisible();
    await expect(page.getByText("badge.revoke").first()).toBeVisible();
    await expect(page.getByText("user.role.updated").first()).toBeVisible();
    await expect(page.getByText("course.unlock.grant").first()).toBeVisible();
    await expect(page.getByText("course.unlock.revoke").first()).toBeVisible();

    // Public verification reflects newly revoked credential
    await page.goto("/verify/AVNX-DWC-L2-2026-DEMO02");
    await expect(page.getByTestId("verify-revoked-banner")).toContainText(
      "Credential Revoked"
    );

    // Switch role to Admin (no separate features) & User -> 403 restricted UI, then restore Super Admin
    await page.goto("/admin");
    await page.getByLabel("Sandbox Role Preview").selectOption("content_admin");
    await expect(page.getByTestId("admin-forbidden-card")).toBeVisible();
    await page.getByLabel("Sandbox Role Preview").selectOption("student");
    await expect(page.getByTestId("admin-forbidden-card")).toBeVisible();
    await page.getByLabel("Sandbox Role Preview").selectOption("super_admin");
    await expect(page.getByTestId("admin-active-role-badge")).toContainText(
      "Super Admin"
    );
  });

  test("6. Prompt Engineering for Medicos course nav, 150-case index, PE1 Mod 1 free / Mod 2 ₹49 unlock, and PE2 ₹99 unlock", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto("/");
    await expect(page.getByTestId("home-courses-section")).toBeVisible();
    await expect(
      page.getByText(/SAVE YOUR TIME & TOKENS WITH PROMPT ENGINEERING/i).first()
    ).toBeVisible();

    // Header Courses dropdown shows ONLY the course name
    await page.getByTestId("header-courses-trigger").click();
    const coursesMenu = page.getByTestId("header-courses-menu");
    await expect(coursesMenu).toBeVisible();
    await expect(coursesMenu).not.toContainText("Basics");
    await expect(coursesMenu).not.toContainText("₹499");
    await expect(coursesMenu).not.toContainText("L1");
    await coursesMenu
      .getByRole("menuitem", { name: /Prompt Engineering for Medicos/i })
      .click();
    await expect(page).toHaveURL(/\/courses\/prompt-engineering/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Prompt Engineering for Medicos" })
    ).toBeVisible();
    await expect(page.getByTestId("course-all-package-card")).toBeVisible();
    await expect(page.getByTestId("course-all-package-card")).toContainText("₹799");
    await expect(page.getByTestId("course-all-package-card")).toContainText("Save ₹147");
    await expect(page.getByTestId("unlock-course-ALL")).toBeVisible();
    await expect(page.getByTestId("course-index-section")).toBeVisible();

    // PE1 Module 1 PDF is free; PE1 Module 2 PDF starts locked (₹49)
    const pe1Mod1Pdf = await page.request.get(
      "/api/courses/prompt-engineering/PE1/pdf?module=1&download=1"
    );
    expect(pe1Mod1Pdf.status()).toBe(200);
    expect(pe1Mod1Pdf.headers()["content-type"]).toContain("application/pdf");
    expect((await pe1Mod1Pdf.body()).subarray(0, 5).toString("latin1")).toBe("%PDF-");

    const pe1Mod2Locked = await page.request.get(
      "/api/courses/prompt-engineering/PE1/pdf?module=2"
    );
    expect(pe1Mod2Locked.status()).toBe(403);

    // PE2 PDF starts locked
    const pe2Locked = await page.request.get(
      "/api/courses/prompt-engineering/PE2/pdf"
    );
    expect(pe2Locked.status()).toBe(403);

    // Open Level 1 Studio: Module 1 is free and interactive
    await page.goto("/courses/prompt-engineering/basics");
    await expect(page.getByTestId("static-llm-response-panel")).toBeVisible();
    await page.getByRole("button", { name: /Weak Prompt/i }).click();
    await expect(page.getByTestId("static-llm-response-panel")).toContainText(
      "Unstructured"
    );

    // Unlock Level 1 Module 2 (₹49) via Razorpay sandbox modal
    await page.getByTestId("level-unlock-btn").click();
    await expect(page.getByTestId("course-checkout-modal")).toBeVisible();
    await page.getByRole("button", { name: /Pay ₹49 via Razorpay/i }).click();
    await page
      .getByRole("button", {
        name: /Complete Verified Test Payment \(Valid HMAC-SHA256\)/i,
      })
      .click();
    await expect(page.getByTestId("course-checkout-verified")).toContainText(
      "Unlocked!"
    );

    const pe1Mod2Unlocked = await page.request.get(
      "/api/courses/prompt-engineering/PE1/pdf?module=2"
    );
    expect(pe1Mod2Unlocked.status()).toBe(200);
    expect(pe1Mod2Unlocked.headers()["content-type"]).toContain("application/pdf");

    // Unlock Level 2 (₹99) via sandbox Razorpay modal with tamper rejection then valid HMAC
    await page.goto("/courses/prompt-engineering");
    await page.getByTestId("unlock-course-PE2").click();
    await expect(page.getByTestId("course-checkout-modal")).toBeVisible();
    await page.getByRole("button", { name: /Pay ₹99 via Razorpay/i }).click();
    await page.getByRole("button", { name: /Test Tampered Signature/i }).click();
    await expect(page.getByTestId("course-checkout-error")).toContainText(
      "signature verification failed"
    );

    await page.getByRole("button", { name: /Pay ₹99 via Razorpay/i }).click();
    await page
      .getByRole("button", {
        name: /Complete Verified Test Payment \(Valid HMAC-SHA256\)/i,
      })
      .click();
    await expect(page.getByTestId("course-checkout-verified")).toContainText(
      "Unlocked!"
    );

    const pe2Unlocked = await page.request.get(
      "/api/courses/prompt-engineering/PE2/pdf"
    );
    expect(pe2Unlocked.status()).toBe(200);
    expect(pe2Unlocked.headers()["content-type"]).toContain("application/pdf");

    // Level 4: Separate Stats & 20 Graphs heading + Result Generation integration
    await page.goto("/courses/prompt-engineering/professionals-researchers");
    await page.getByTestId("level4-stats-graphs-tab").click();
    await expect(page.getByTestId("level4-stats-graphs-section")).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: /Descriptive Statistics Prompts \(6 Tasks\)/i,
      })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: /Statistical Models & Functions by Research Task \(10 Models\)/i,
      })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: /20 Data Visualization & Graph Generation Prompts/i,
      })
    ).toBeVisible();
    await expect(page.getByTestId("pe4-graph-card-1")).toBeVisible();
    await expect(page.getByTestId("pe4-graph-card-20")).toBeVisible();

    await page.getByRole("button", { name: /Thesis Toolkit & PDF/i }).click();
    await expect(page.getByTestId("result-generation-stats-panel")).toBeVisible();

    expect(errors).toEqual([]);
  });
});
