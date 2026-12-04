import type { MetadataRoute } from "next";
import { getCanonicalAppUrl } from "@/lib/app-url";

const PUBLIC_ROUTES = [
  "/",
  "/about",
  "/how-it-works",
  "/levels",
  "/pricing",
  "/faq",
  "/privacy",
  "/terms",
  "/refund-policy",
  "/contact",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getCanonicalAppUrl();

  return PUBLIC_ROUTES.map((route) => ({
    url: route === "/" ? baseUrl : `${baseUrl}${route}`,
    changeFrequency: route === "/" || route === "/pricing" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route === "/levels" || route === "/pricing" ? 0.9 : 0.7,
  }));
}
