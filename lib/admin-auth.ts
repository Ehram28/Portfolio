
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Server-only admin authentication.
 *
 * Sessions are stateless HMAC-SHA256 signed tokens:
 *   base64url(JSON payload with expiry) + "." + base64url(signature)
 */

export const ADMIN_SESSION_COOKIE = "portfolio_admin_session";
export const ADMIN_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function sessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  return secret && secret.length > 0 ? secret : null;
}

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufferA = Buffer.from(a, "utf8");
  const bufferB = Buffer.from(b, "utf8");
  if (bufferA.length !== bufferB.length) {
    // Compare against itself so timing does not reveal the length mismatch.
    timingSafeEqual(bufferA, bufferA);
    return false;
  }
  return timingSafeEqual(bufferA, bufferB);
}

export function createSessionCookieValue(): string | null {
  const secret = sessionSecret();
  if (!secret) return null;

  const payload = Buffer.from(
    JSON.stringify({
      exp: Date.now() + ADMIN_SESSION_MAX_AGE_SECONDS * 1000,
    }),
    "utf8"
  ).toString("base64url");

  return `${payload}.${sign(payload, secret)}`;
}

export function verifySessionCookieValue(
  value: string | undefined | null
): boolean {
  const secret = sessionSecret();
  if (!secret || !value) return false;

  const parts = value.split(".");
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  if (!payload || !signature) return false;

  if (!timingSafeStringEqual(signature, sign(payload, secret))) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { exp?: unknown };
    return typeof parsed.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function checkAdminPassword(input: unknown): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof input !== "string" || input.length === 0) {
    return false;
  }
  return timingSafeStringEqual(input, expected);
}
