function normalizeExplicitHttpUrl(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

function normalizeVercelHost(hostValue: string | undefined): string | null {
  const trimmed = hostValue?.trim();
  if (!trimmed) return null;

  const cleanedHost = trimmed
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "");
  if (!cleanedHost) return null;

  try {
    const parsed = new URL(`https://${cleanedHost}`);
    return parsed.origin;
  } catch {
    return null;
  }
}

/**
 * Resolves the canonical public origin for metadata, auth callbacks,
 * QR verification URLs, robots.txt, and sitemap.xml.
 */
export function getCanonicalAppUrl(): string {
  return (
    normalizeExplicitHttpUrl(process.env.NEXT_PUBLIC_APP_URL) ??
    normalizeVercelHost(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
    normalizeVercelHost(process.env.VERCEL_URL) ??
    "http://localhost:3000"
  );
}
