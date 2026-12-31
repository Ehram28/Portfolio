/**
 * Server-only Supabase configuration shared by the content store
 * (PostgREST) and the admin media upload (Storage).
 *
 * Never import this from client components: it reads the service-role
 * key from the environment.
 */

export function supabaseConfig(): { url: string; serviceKey: string } | null {
  const url = process.env.SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) return null;
  return { url: url.replace(/\/+$/, ""), serviceKey };
}

/**
 * New Supabase secret keys (sb_secret_...) are not JWTs: they must go in
 * the apikey header only. Sending one as Authorization: Bearer makes
 * Supabase reject the request (invalid JWT / falls back to anon, so
 * RLS and storage policies block writes). Legacy service_role JWTs need
 * both headers.
 */
export function supabaseHeaders(
  serviceKey: string
): Record<string, string> {
  if (serviceKey.startsWith("sb_")) {
    return { apikey: serviceKey };
  }
  return {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
  };
}
