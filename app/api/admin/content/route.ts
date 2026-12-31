import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  verifySessionCookieValue,
} from "@/lib/admin-auth";
import {
  getMergedContent,
  getStoredContent,
  saveStoredContent,
} from "@/lib/content-store";
import type { CertificationItem, TrainingItem } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

function isAuthorized(request: NextRequest): boolean {
  return verifySessionCookieValue(
    request.cookies.get(ADMIN_SESSION_COOKIE)?.value
  );
}

function unauthorized() {
  return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
}

function badRequest(message: string) {
  return NextResponse.json({ ok: false, error: message }, { status: 400 });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function requiredString(
  record: Record<string, unknown>,
  field: string
): string | null {
  const value = record[field];
  return typeof value === "string" ? value : null;
}

function optionalString(
  record: Record<string, unknown>,
  field: string
): string | undefined | null {
  const value = record[field];
  if (value === undefined || value === null || value === "") return undefined;
  return typeof value === "string" ? value : null;
}

function stringArray(
  record: Record<string, unknown>,
  field: string
): string[] | undefined | null {
  const value = record[field];
  if (value === undefined || value === null) return undefined;
  if (!Array.isArray(value)) return null;
  if (!value.every((item) => typeof item === "string")) return null;
  return value as string[];
}

function parseCertifications(value: unknown): CertificationItem[] | null {
  if (!Array.isArray(value)) return null;

  const result: CertificationItem[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) return null;
    const title = requiredString(entry, "title");
    const issuer = requiredString(entry, "issuer");
    const date = requiredString(entry, "date");
    const details = optionalString(entry, "details");
    const certificateUrl = optionalString(entry, "certificateUrl");
    const verificationUrl = optionalString(entry, "verificationUrl");
    const credentialUrl = optionalString(entry, "credentialUrl");
    const skills = stringArray(entry, "skills");
    if (
      title === null ||
      issuer === null ||
      date === null ||
      details === null ||
      certificateUrl === null ||
      verificationUrl === null ||
      credentialUrl === null ||
      skills === null
    ) {
      return null;
    }
    result.push({
      title,
      issuer,
      date,
      ...(details !== undefined ? { details } : {}),
      ...(skills !== undefined ? { skills } : {}),
      ...(certificateUrl !== undefined ? { certificateUrl } : {}),
      ...(verificationUrl !== undefined ? { verificationUrl } : {}),
      ...(credentialUrl !== undefined ? { credentialUrl } : {}),
    });
  }
  return result;
}

const TRAINING_TYPES = ["Training", "Internship", "Job"] as const;

function parseTraining(value: unknown): TrainingItem[] | null {
  if (!Array.isArray(value)) return null;

  const result: TrainingItem[] = [];
  for (const entry of value) {
    if (!isRecord(entry)) return null;
    const title = requiredString(entry, "title");
    const organization = requiredString(entry, "organization");
    const description = requiredString(entry, "description");
    const years = optionalString(entry, "years");
    const credentialUrl = optionalString(entry, "credentialUrl");
    const skills = stringArray(entry, "skills");
    const type = entry.type;
    if (
      title === null ||
      organization === null ||
      description === null ||
      years === null ||
      credentialUrl === null ||
      skills === null ||
      typeof type !== "string" ||
      !(TRAINING_TYPES as readonly string[]).includes(type)
    ) {
      return null;
    }
    result.push({
      title,
      organization,
      type: type as TrainingItem["type"],
      description,
      skills: skills ?? [],
      years: years ?? "",
      ...(credentialUrl !== undefined ? { credentialUrl } : {}),
    });
  }
  return result;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) return unauthorized();

  const content = await getMergedContent();
  return NextResponse.json(
    {
      certifications: content.certifications,
      training: content.training,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(request: NextRequest) {
  if (!isAuthorized(request)) return unauthorized();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("Request body must be valid JSON.");
  }
  if (!isRecord(body)) {
    return badRequest("Request body must be an object.");
  }

  const certifications = parseCertifications(body.certifications);
  if (certifications === null) {
    return badRequest(
      "Certifications must be a list of entries with title, issuer, and date."
    );
  }

  const training = parseTraining(body.training);
  if (training === null) {
    return badRequest(
      "Training must be a list of entries with title, organization, type, and description."
    );
  }

  try {
    const existing = (await getStoredContent()) ?? {};
    await saveStoredContent({ ...existing, certifications, training });
  } catch (error) {
    // Authenticated admin only: surface the storage error so setup
    // problems (table, key, URL) can be diagnosed from the panel.
    const message =
      error instanceof Error ? error.message : "Could not save content.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
