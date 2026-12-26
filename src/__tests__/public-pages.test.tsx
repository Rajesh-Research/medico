import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import HomePage from "@/app/page";
import LevelsPage from "@/app/levels/page";
import PricingPage from "@/app/pricing/page";
import FaqPage from "@/app/faq/page";
import ContactPage from "@/app/contact/page";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { LoginForm } from "@/components/auth/LoginForm";

vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...rest
  }: {
    children: React.ReactNode;
    href: string;
  }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

describe("Public Pages & Auth Form Rendering", () => {
  it("renders streamlined HomePage copy, 5 levels, and non-clinical disclaimer", () => {
    render(<HomePage />);
    expect(
      screen.queryByText("WHY SHOULD TECHIES HAVE ALL THE FUN?")
    ).toBeNull();
    expect(screen.queryByText(/Step into five interactive/i)).toBeNull();
    expect(screen.queryByText("MBBS Years 1–5 & PG")).toBeNull();
    expect(screen.queryByText("One-Time INR Unlocks")).toBeNull();
    expect(screen.queryByText("01 /")).toBeNull();
    expect(screen.queryByText("Simple One-Time Unlocks")).toBeNull();
    expect(screen.queryByText("Built for MBBS & PG Learners")).toBeNull();
    expect(screen.queryByRole("link", { name: /View Pricing/i })).toBeNull();

    expect(
      screen.getByRole("heading", { level: 1, name: "AI-Ready Medico 2030" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Doctors in the Age of AI - AI Awareness and Future Readiness"
      )
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Preparing Medicos for the Digital Healthcare World of 2030."
      )
    ).toBeInTheDocument();
    expect(screen.queryByText(/Digital White Coat/i)).toBeNull();
    expect(screen.getAllByText(/AI Discovery Lab/i).length).toBeGreaterThan(0);
    expect(
      screen.getAllByRole("img", { name: /AVEERANEX/i }).length
    ).toBeGreaterThan(0);
    expect(
      screen.getByTestId("digital-white-coat-trigger")
    ).toBeInTheDocument();
    expect(screen.getByTestId("home-courses-section")).toBeInTheDocument();
    expect(screen.getByText("Prompt Engineering for Medicos")).toBeInTheDocument();
    expect(
      screen.getByText(/SAVE YOUR TIME & TOKENS WITH PROMPT ENGINEERING/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Non-Clinical Educational Scope Notice/i)
    ).toBeInTheDocument();
    expect(screen.queryByText("Zero Runtime LLMs")).toBeNull();
    expect(screen.queryByText("No Public Leaderboards")).toBeNull();
    expect(screen.queryByText("100% Synthetic Cases")).toBeNull();
  });

  it("renders all five level tabs on LevelsPage", () => {
    render(<LevelsPage />);
    expect(
      screen.getByRole("heading", { name: "Explore the Five Levels" })
    ).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /L1: AI Aware/i })).toBeInTheDocument();
    expect(
      screen.getByRole("tab", { name: /L5: Responsible AI Integrator/i })
    ).toBeInTheDocument();
  });

  it("renders itemized INR + 18% GST pricing schedule and full-package unlock on PricingPage", () => {
    render(<PricingPage />);
    expect(
      screen.getByRole("heading", { name: "Simple, One-Time Level Unlocks" })
    ).toBeInTheDocument();
    expect(screen.getAllByText("₹12").length).toBeGreaterThan(0);
    expect(screen.getAllByText("₹990").length).toBeGreaterThan(0);
    expect(
      screen.getByText("AI-Ready Medico 2030 - 5 Levels")
    ).toBeInTheDocument();
    expect(screen.getByText("₹1,555")).toBeInTheDocument();
    const pkgLink = screen.getByRole("link", {
      name: /Unlock Entire Package/i,
    });
    expect(pkgLink).toHaveAttribute("href", "/checkout?level=ALL");
  });

  it("renders categorized FAQ questions on FaqPage", () => {
    render(<FaqPage />);
    expect(
      screen.getByRole("heading", { name: "Frequently Asked Questions" })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Does AIVA use Gemini, OpenAI, or any generative LLM/i)
    ).toBeInTheDocument();
  });

  it("renders ContactPage with synthetic data confirmation checkbox", () => {
    render(<ContactPage />);
    expect(
      screen.getByRole("heading", { name: "Contact AVEERANEX Support" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Send Support Inquiry/i })
    ).toBeInTheDocument();
  });

  it("renders RegisterForm and LoginForm (including forgot password toggle) cleanly", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<RegisterForm supabaseConfigured={false} />);
    expect(screen.getByLabelText("Full Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Contact Number")).toBeInTheDocument();
    expect(screen.getByLabelText("Address")).toBeInTheDocument();
    expect(screen.getByLabelText("City")).toBeInTheDocument();
    expect(screen.getByLabelText("State")).toBeInTheDocument();
    expect(screen.getByLabelText("Country")).toBeInTheDocument();
    expect(screen.getByLabelText("Pin Code")).toBeInTheDocument();
    expect(
      screen.queryByText(/Local Supabase Setup Needed/i)
    ).toBeNull();
    expect(screen.queryByText(/\.env\.local/i)).toBeNull();
    expect(
      screen.queryByRole("option", { name: "MBBS Year 1" })
    ).toBeNull();
    expect(
      screen.queryByRole("option", { name: "MBBS Year 2" })
    ).toBeNull();
    expect(
      screen.getByRole("option", { name: "MBBS Year 3" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "MBBS Year 5" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: "MD / MS Resident (Year 1)" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Create Account/i })
    ).toBeInTheDocument();
    unmount();

    render(<LoginForm supabaseConfigured={false} />);
    expect(
      screen.queryByText(/Supabase Environment Not Connected/i)
    ).toBeNull();
    expect(screen.queryByText(/\.env\.local/i)).toBeNull();
    expect(screen.getByLabelText("Email Address")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign In/i })).toBeInTheDocument();

    await user.click(screen.getByTestId("forgot-password-toggle"));
    expect(screen.getByLabelText("Account Email Address")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Send Reset Link/i })
    ).toBeInTheDocument();
  });
});
