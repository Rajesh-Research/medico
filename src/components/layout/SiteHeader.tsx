"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  GraduationCap,
  Menu,
  ShieldCheck,
  Sparkles,
  UserCircle2,
  X,
} from "lucide-react";
import { AveeranexLogo } from "@/components/layout/AveeranexLogo";
import { cn } from "@/lib/utils";

const COURSE_QUICK_LINKS = [
  {
    href: "/courses/prompt-engineering/basics",
    code: "L1",
    label: "Basics",
    priceLabel: "Mod 1 Free · ₹49",
    color: "#2563EB",
  },
  {
    href: "/courses/prompt-engineering/medical-doctors",
    code: "L2",
    label: "Medical Doctors",
    priceLabel: "₹99",
    color: "#0D9488",
  },
  {
    href: "/courses/prompt-engineering/clinicians-practitioners",
    code: "L3",
    label: "Clinicians & Practitioners",
    priceLabel: "₹299",
    color: "#7C3AED",
  },
  {
    href: "/courses/prompt-engineering/professionals-researchers",
    code: "L4",
    label: "Professionals & Researchers",
    priceLabel: "₹499",
    color: "#D97706",
  },
] as const;

const PRIMARY_NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/hospital", label: "3D Hospital" },
  { href: "/levels", label: "Five Levels" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/pricing", label: "Pricing" },
  { href: "/dashboard", label: "Dashboard" },
] as const;

const SECONDARY_MOBILE_LINKS = [
  { href: "/about", label: "About" },
  { href: "/payments", label: "Payments" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
] as const;

interface SessionSummary {
  authenticated: boolean;
  displayName: string | null;
  roleLabel: string | null;
  isSuperAdmin: boolean;
}

export function SiteHeader() {
  const pathname = usePathname() ?? "";
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [coursesOpen, setCoursesOpen] = React.useState(false);
  const coursesRef = React.useRef<HTMLDivElement | null>(null);
  const [session, setSession] = React.useState<SessionSummary>({
    authenticated: false,
    displayName: null,
    roleLabel: null,
    isSuperAdmin: false,
  });

  React.useEffect(() => {
    setMobileOpen(false);
    setCoursesOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (!coursesOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        coursesRef.current &&
        !coursesRef.current.contains(event.target as Node)
      ) {
        setCoursesOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") setCoursesOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [coursesOpen]);

  const coursesActive = pathname === "/courses" || pathname.startsWith("/courses/");

  React.useEffect(() => {
    let active = true;
    fetch("/api/auth/session", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SessionSummary | null) => {
        if (active && data && typeof data.authenticated === "boolean") {
          setSession(data);
        }
      })
      .catch(() => {
        // Keep anonymous nav gracefully if endpoint cannot be reached
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#474B4F] bg-[#16191D]/98 backdrop-blur-xs">
      <div className="mx-auto flex h-[64px] max-w-[1320px] items-center justify-between gap-2 px-3 sm:h-[68px] sm:gap-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#86C232] sm:gap-3"
        >
          <span className="keep-light inline-flex shrink-0 items-center rounded-md bg-white px-2 py-1 shadow-xs sm:px-2.5">
            <AveeranexLogo showTagline={false} className="h-3.5 w-auto sm:h-5" />
          </span>
          <span className="hidden flex-col leading-tight sm:flex">
            <span className="text-xs font-bold tracking-[0.12em] text-[#FFFFFF] uppercase">
              AI-Ready Medico 2030
            </span>
            <span className="text-[10px] font-bold tracking-[0.14em] text-[#A3DA54] uppercase">
              Research &bull; Technology &bull; Innovation
            </span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {PRIMARY_NAV_LINKS.slice(0, 1).map((link) => {
            const active = pathname === "/";
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-[13px] font-bold transition-colors duration-150",
                  active
                    ? "border-[#86C232]/80 bg-[#26321D] text-[#BEF264]"
                    : "border-transparent text-[#E6E9EB] hover:border-[#474B4F] hover:bg-[#2A2E32] hover:text-[#FFFFFF]"
                )}
              >
                {link.label}
              </Link>
            );
          })}

          {/* Courses Dropdown */}
          <div ref={coursesRef} className="relative">
            <button
              type="button"
              data-testid="header-courses-trigger"
              aria-expanded={coursesOpen}
              aria-haspopup="menu"
              onClick={() => setCoursesOpen((prev) => !prev)}
              className={cn(
                "inline-flex items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-[13px] font-bold transition-colors duration-150",
                coursesActive || coursesOpen
                  ? "border-[#86C232]/80 bg-[#26321D] text-[#BEF264]"
                  : "border-transparent text-[#E6E9EB] hover:border-[#474B4F] hover:bg-[#2A2E32] hover:text-[#FFFFFF]"
              )}
            >
              Courses
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform duration-150",
                  coursesOpen && "rotate-180"
                )}
              />
            </button>

            {coursesOpen ? (
              <div
                role="menu"
                data-testid="header-courses-menu"
                className="absolute left-0 top-full z-50 mt-2 w-[340px] rounded-xl border border-[#474B4F] bg-[#1B1E21] p-3 shadow-2xl"
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#86C232] uppercase">
                    <GraduationCap className="h-3.5 w-3.5" />
                    AVEERANEX Courses
                  </span>
                  <Link
                    href="/courses"
                    role="menuitem"
                    onClick={() => setCoursesOpen(false)}
                    className="text-[11px] font-bold text-[#D4D7D9] hover:text-[#BEF264]"
                  >
                    All Courses &rarr;
                  </Link>
                </div>

                <Link
                  href="/courses/prompt-engineering"
                  role="menuitem"
                  onClick={() => setCoursesOpen(false)}
                  className="block rounded-lg border border-[#61892F]/70 bg-[#25311E] p-3 transition-colors hover:border-[#86C232]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#FFFFFF]">
                      Prompt Engineering for Medicos
                    </span>
                    <Sparkles className="h-4 w-4 shrink-0 text-[#BEF264]" />
                  </div>
                  <p className="mt-1 text-[11px] font-bold text-[#A3DA54]">
                    SAVE YOUR TIME &amp; TOKENS WITH PROMPT ENGINEERING
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#D4D7D9]">
                    4 Levels &middot; 6 Modules &middot; 150 Cases &middot; 48 Labs &middot; Static PDFs
                  </p>
                </Link>

                <div className="mt-2.5 grid grid-cols-1 gap-1 border-t border-[#34383C] pt-2.5">
                  {COURSE_QUICK_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      role="menuitem"
                      onClick={() => setCoursesOpen(false)}
                      className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold text-[#E6E9EB] transition-colors hover:bg-[#2A2E32] hover:text-[#FFFFFF]"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
                          style={{ backgroundColor: item.color }}
                        >
                          {item.code}
                        </span>
                        {item.label}
                      </span>
                      <span
                        className={cn(
                          "font-bold",
                          item.priceLabel.includes("Free")
                            ? "text-[#BEF264]"
                            : "text-[#D4D7D9]"
                        )}
                      >
                        {item.priceLabel}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {PRIMARY_NAV_LINKS.slice(1).map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-[13px] font-bold transition-colors duration-150",
                  active
                    ? "border-[#86C232]/80 bg-[#26321D] text-[#BEF264]"
                    : "border-transparent text-[#E6E9EB] hover:border-[#474B4F] hover:bg-[#2A2E32] hover:text-[#FFFFFF]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth / Role Actions */}
        <div className="hidden items-center gap-2 lg:flex">
          {session.authenticated ? (
            <>
              {session.isSuperAdmin ? (
                <Link
                  href="/admin"
                  className="inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#86C232]/80 bg-[#26321D] px-3 text-xs font-bold text-[#BEF264] transition-colors hover:bg-[#314223] hover:text-[#FFFFFF]"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Super Admin
                </Link>
              ) : null}
              <Link
                href="/account"
                className="inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#5A6066] bg-[#222629] px-3.5 text-xs font-bold text-[#FFFFFF] transition-colors hover:border-[#86C232] hover:text-[#BEF264]"
              >
                <UserCircle2 className="h-3.5 w-3.5 text-[#86C232]" />
                Account
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-lg border border-[#5A6066] bg-[#222629] px-4 text-xs font-bold text-[#FFFFFF] transition-colors hover:border-[#86C232] hover:text-[#BEF264]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-lg bg-[#86C232] px-4 text-xs font-bold text-[#181B1E] transition-colors hover:bg-[#96D142]"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Direct Auth Controls + Menu Toggle */}
        <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
          {session.authenticated ? (
            <>
              {session.isSuperAdmin ? (
                <Link
                  href="/admin"
                  className="inline-flex h-8 items-center justify-center gap-1 whitespace-nowrap rounded-md border border-[#86C232]/80 bg-[#26321D] px-2 text-[11px] font-bold text-[#BEF264] transition-colors hover:bg-[#314223]"
                >
                  <ShieldCheck className="h-3 w-3" />
                  Admin
                </Link>
              ) : null}
              <Link
                href="/account"
                className="inline-flex h-8 items-center justify-center gap-1 whitespace-nowrap rounded-md border border-[#5A6066] bg-[#222629] px-2.5 text-[11px] font-bold text-[#FFFFFF] transition-colors hover:border-[#86C232]"
              >
                <UserCircle2 className="h-3 w-3 text-[#86C232]" />
                Account
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                data-testid="mobile-header-signin"
                className="inline-flex h-8 items-center justify-center whitespace-nowrap rounded-md border border-[#5A6066] bg-[#222629] px-2.5 text-[11px] font-bold text-[#FFFFFF] transition-colors hover:border-[#86C232] hover:text-[#BEF264]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                data-testid="mobile-header-register"
                className="inline-flex h-8 items-center justify-center whitespace-nowrap rounded-md bg-[#86C232] px-2.5 text-[11px] font-bold text-[#181B1E] transition-colors hover:bg-[#96D142]"
              >
                Register
              </Link>
            </>
          )}

          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#5A6066] bg-[#222629] text-[#FFFFFF] transition-colors duration-150 hover:border-[#86C232]"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen ? (
        <div
          id="mobile-nav-drawer"
          className="border-t border-[#474B4F] bg-[#181B1E] px-4 pb-6 pt-3 lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {PRIMARY_NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname === link.href ||
                    pathname.startsWith(`${link.href}/`);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-lg px-3.5 py-2.5 text-sm font-bold transition-colors duration-150",
                    active
                      ? "bg-[#26321D] text-[#BEF264]"
                      : "text-[#E6E9EB] hover:bg-[#2A2E32] hover:text-[#FFFFFF]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-2 border-t border-[#34383C] pt-2">
              <p className="px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#86C232] uppercase">
                Courses &middot; Prompt Engineering for Medicos
              </p>
              <Link
                href="/courses/prompt-engineering"
                className="block rounded-lg border border-[#61892F]/70 bg-[#25311E] px-3.5 py-2.5 text-sm font-bold text-[#FFFFFF]"
              >
                Prompt Engineering Overview
                <span className="mt-0.5 block text-[11px] font-normal text-[#BEF264]">
                  SAVE YOUR TIME &amp; TOKENS &middot; 4 Levels &middot; Mod 1 Free &middot; Mod 2 ₹49
                </span>
              </Link>
              <div className="mt-1.5 grid grid-cols-2 gap-1">
                {COURSE_QUICK_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-lg bg-[#222629] px-3 py-2 text-[11px] font-bold text-[#E6E9EB] hover:bg-[#2A2E32]"
                  >
                    {item.code}: {item.label}{" "}
                    <span className="text-[#86C232]">({item.priceLabel})</span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="mt-2 border-t border-[#34383C] pt-2">
              <p className="px-3.5 py-1 text-[11px] font-bold tracking-wider text-[#B6BCC2] uppercase">
                More
              </p>
              <div className="grid grid-cols-2 gap-1">
                {SECONDARY_MOBILE_LINKS.map((link) => {
                  const active =
                    pathname === link.href ||
                    pathname.startsWith(`${link.href}/`);

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                        "rounded-lg px-3.5 py-2 text-xs font-bold transition-colors duration-150",
                        active
                          ? "bg-[#26321D] text-[#BEF264]"
                          : "text-[#E6E9EB] hover:bg-[#2A2E32] hover:text-[#FFFFFF]"
                      )}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#34383C] pt-4">
            {session.authenticated ? (
              <>
                {session.isSuperAdmin ? (
                  <Link
                    href="/admin"
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[#86C232] bg-[#26321D] text-sm font-bold text-[#BEF264]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Super Admin
                  </Link>
                ) : (
                  <Link
                    href="/dashboard"
                    className="inline-flex h-10 items-center justify-center rounded-lg border border-[#5A6066] bg-[#222629] text-sm font-bold text-[#FFFFFF]"
                  >
                    Dashboard
                  </Link>
                )}
                <Link
                  href="/account"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#86C232] text-sm font-bold text-[#181B1E]"
                >
                  <UserCircle2 className="h-4 w-4" />
                  Account
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-[#5A6066] bg-[#222629] text-sm font-bold text-[#FFFFFF]"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-[#86C232] text-sm font-bold text-[#181B1E]"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
