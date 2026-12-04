import type { MetadataRoute } from "next";
import { getCanonicalAppUrl } from "@/lib/app-url";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getCanonicalAppUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/verify/"],
        disallow: [
          "/admin",
          "/admin/",
          "/api/",
          "/account",
          "/checkout",
          "/payments",
          "/dashboard",
          "/passport",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
