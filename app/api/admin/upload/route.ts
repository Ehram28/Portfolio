import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  verifySessionCookieValue,
} from "@/lib/admin-auth";
import { supabaseConfig, supabaseHeaders } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

const BUCKET = "portfolio-media";
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "application/pdf",
];

function isAuthorized(request: NextRequest): boolean {
  return verifySessionCookieValue(
    request.cookies.get(ADMIN_SESSION_COOKIE)?.value
  );
}

function errorResponse(message: string, status: number) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

/**
 * Make a filename safe to embed in a storage path: drop any directory
 * part, keep only letters, digits, dot, dash and underscore.
 */
function sanitizeFilename(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  const cleaned = base
    .replace(/[^A-Za-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[.-]+/, "")
    .slice(0, 80);
  return cleaned || "upload";
}

/**
 * Make sure the public media bucket exists, creating it on first use.
 * Throws with an owner-readable message when it cannot be ensured.
 */
async function ensureBucket(config: {
  url: string;
  serviceKey: string;
}): Promise<void> {
  const headers = supabaseHeaders(config.serviceKey);

  const existing = await fetch(`${config.url}/storage/v1/bucket/${BUCKET}`, {
    headers,
    cache: "no-store",
  });
  if (existing.ok) return;

  if (existing.status !== 404) {
    const detail = await existing.text().catch(() => "");
    throw new Error(
      `Could not check the storage bucket (${existing.status}): ${detail.slice(0, 300)}`
    );
  }

  const created = await fetch(`${config.url}/storage/v1/bucket`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      id: BUCKET,
      name: BUCKET,
      public: true,
      file_size_limit: MAX_FILE_BYTES,
      allowed_mime_types: ALLOWED_MIME_TYPES,
    }),
    cache: "no-store",
  });

  if (!created.ok) {
    const detail = await created.text().catch(() => "");
    throw new Error(
      `Could not create the storage bucket (${created.status}): ${detail.slice(0, 300)} ` +
        `Please create a public bucket named "${BUCKET}" in Supabase Storage, then try again.`
    );
  }
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return errorResponse("Unauthorized.", 401);
  }

  const config = supabaseConfig();
  if (!config) {
    return errorResponse("Media storage is not configured.", 500);
  }

  let file: FormDataEntryValue | null;
  try {
    const formData = await request.formData();
    file = formData.get("file");
  } catch {
    return errorResponse("Request must be multipart form data.", 400);
  }

  if (!(file instanceof File) || file.size === 0) {
    return errorResponse("No file was provided.", 400);
  }
  if (file.size > MAX_FILE_BYTES) {
    return errorResponse("File is too large. The limit is 10 MB.", 400);
  }
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return errorResponse(
      "That file type is not allowed. Use PNG, JPEG, WebP, GIF, SVG or PDF.",
      400
    );
  }

  const path = `uploads/${Date.now()}-${randomBytes(4).toString("hex")}-${sanitizeFilename(file.name)}`;

  try {
    await ensureBucket(config);

    const uploaded = await fetch(
      `${config.url}/storage/v1/object/${BUCKET}/${path}`,
      {
        method: "POST",
        headers: {
          ...supabaseHeaders(config.serviceKey),
          "Content-Type": file.type,
          "x-upsert": "false",
        },
        body: Buffer.from(await file.arrayBuffer()),
        cache: "no-store",
      }
    );

    if (!uploaded.ok) {
      const detail = await uploaded.text().catch(() => "");
      // Authenticated admin only: surface the storage error so setup
      // problems (bucket, key, permissions) can be diagnosed in-panel.
      return errorResponse(
        `Upload failed (${uploaded.status}): ${detail.slice(0, 300)}`,
        500
      );
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Upload failed. Please try again.";
    return errorResponse(message, 500);
  }

  return NextResponse.json({
    ok: true,
    url: `${config.url}/storage/v1/object/public/${BUCKET}/${path}`,
  });
}
