
import { portfolioData, type PortfolioData } from "@/lib/portfolio-data";

/**
 * Server-only content store backed by Supabase PostgREST.
 *
 * A single row (id = "main") in public.portfolio_content holds a JSON
 * partial of PortfolioData. Stored values win over the static defaults
 * per top-level key, so the site keeps working even if the database is
 * empty or unreachable.
 */

function supabaseConfig(): { url: string; serviceKey: string } | null {
  const url = process.env.SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;
  return { url: url.replace(/\/+$/, ""), serviceKey };
}

/**
 * New Supabase secret keys (sb_secret_...) are not JWTs: they must go in
 * the apikey header only. Sending one as Authorization: Bearer makes
 * PostgREST reject the request (invalid JWT / falls back to anon, so
 * RLS blocks writes). Legacy service_role JWTs need both headers.
 */
function supabaseHeaders(serviceKey: string): Record<string, string> {
  if (serviceKey.startsWith("sb_")) {
    return { apikey: serviceKey };
  }
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
  };
}

export async function getStoredContent(): Promise<Partial<PortfolioData> | null> {
  const config = supabaseConfig();
  if (!config) return null;

  try {
    const response = await fetch(
      `${config.url}/rest/v1/portfolio_content?id=eq.main&select=data`,
      {
        headers: supabaseHeaders(config.serviceKey),
        cache: "no-store",
      }
    );
    if (!response.ok) return null;

    const rows = (await response.json()) as unknown;
    if (!Array.isArray(rows) || rows.length === 0) return null;

    const data = (rows[0] as { data?: unknown })?.data;
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;

    return data as Partial<PortfolioData>;
  } catch {
    return null;
  }
}

export async function saveStoredContent(
  data: Partial<PortfolioData>
): Promise<void> {
  const config = supabaseConfig();
  if (!config) {
    throw new Error("Content storage is not configured.");
  }

  const response = await fetch(`${config.url}/rest/v1/portfolio_content`, {
    method: "POST",
    headers: {
      ...supabaseHeaders(config.serviceKey),
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify({
      id: "main",
      data,
      updated_at: new Date().toISOString(),
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Supabase save failed (${response.status}): ${detail.slice(0, 300)}`
    );
  }
}

export async function getMergedContent(): Promise<PortfolioData> {
  const stored = await getStoredContent();
  if (!stored) return portfolioData;
  return { ...portfolioData, ...stored };
}
