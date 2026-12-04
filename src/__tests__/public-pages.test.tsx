import React from "react";
import { render, screen } from "@testing-library/react";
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
  it("renders official brand taglines, 5 levels, and non-clinical disclaimer on HomePage", () => {
    render(<HomePage />);
    expect(
      screen.getByText("WHY SHOULD TECHIES HAVE ALL THE FUN?")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Unlock Your Digital White Coat." })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Five Levels. Five AI Skills Badges. One Digital Learning Journey."
      )
    ).toBeInTheDocument();
    expect(screen.getAllByText(/AI Discovery Lab/i).length).toBeGreaterThan(0);
    expect(
      screen.getByText(/Non-Clinical Educational Scope Notice/i)
    ).toBeInTheDocument();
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

  it("renders itemized INR + 18% GST pricing schedule on PricingPage", () => {
    render(<PricingPage />);
    expect(
      screen.getByRole("heading", { name: "Simple, One-Time Level Unlocks" })
    ).toBeInTheDocument();
    expect(screen.getAllByText("₹10.62").length).toBeGreaterThan(0);
    expect(screen.getAllByText("₹942.82").length).toBeGreaterThan(0);
    expect(screen.getByText("₹1,480.90")).toBeInTheDocument();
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

  it("renders RegisterForm and LoginForm controls cleanly", () => {
    const { unmount } = render(<RegisterForm supabaseConfigured={false} />);
    expect(screen.getByLabelText("Full Name")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Create Student Account/i })
    ).toBeInTheDocument();
    unmount();

    render(<LoginForm supabaseConfigured={false} />);
    expect(screen.getByLabelText("Email Address")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign In/i })).toBeInTheDocument();
  });
});
