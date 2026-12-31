import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  verifySessionCookieValue,
} from "@/lib/admin-auth";
import { getMergedContent, saveStoredContent } from "@/lib/content-store";
import {
  portfolioData,
  type BlogPostItem,
  type CertificationItem,
  type EducationItem,
  type FocusAreaItem,
  type PortfolioData,
  type ProjectItem,
  type SkillCategoryItem,
  type StatItem,
  type TrainingItem,
  type UpdateItem,
} from "@/lib/portfolio-data";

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

// --- Field parsers. Each returns the value, undefined for an absent
// optional field, or null when the value is present but invalid. ---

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

// Generic list parser: `parse` returns the item or the name of the
// first invalid field, so errors can point at the exact spot.
function parseList<T>(
  section: string,
  value: unknown,
  parse: (entry: Record<string, unknown>) => T | string
): T[] | string {
  if (!Array.isArray(value)) return `${section} must be a list.`;
  const result: T[] = [];
  for (let i = 0; i < value.length; i++) {
    const entry = value[i];
    if (!isRecord(entry)) return `${section} entry ${i + 1} is invalid.`;
    const parsed = parse(entry);
    if (typeof parsed === "string") {
      return `${section} entry ${i + 1}: ${parsed} is invalid or missing.`;
    }
    result.push(parsed);
  }
  return result;
}

function parseSocials(value: unknown) {
  return parseList("Socials", value, (entry) => {
    const label = requiredString(entry, "label");
    if (label === null) return "label";
    const href = requiredString(entry, "href");
    if (href === null) return "href";
    return { label, href };
  });
}

function parseStats(value: unknown) {
  return parseList<StatItem>("Stats", value, (entry) => {
    const label = requiredString(entry, "label");
    if (label === null) return "label";
    const statValue = requiredString(entry, "value");
    if (statValue === null) return "value";
    const detail = requiredString(entry, "detail");
    if (detail === null) return "detail";
    return { label, value: statValue, detail };
  });
}

function parseFocusAreas(value: unknown) {
  return parseList<FocusAreaItem>("Focus Areas", value, (entry) => {
    const title = requiredString(entry, "title");
    if (title === null) return "title";
    const description = requiredString(entry, "description");
    if (description === null) return "description";
    const tools = stringArray(entry, "tools");
    if (tools === null) return "tools";
    return { title, description, tools: tools ?? [] };
  });
}

function parseUpdates(value: unknown) {
  return parseList<UpdateItem>("Updates", value, (entry) => {
    const title = requiredString(entry, "title");
    if (title === null) return "title";
    const status = requiredString(entry, "status");
    if (status === null) return "status";
    const description = requiredString(entry, "description");
    if (description === null) return "description";
    const points = stringArray(entry, "points");
    if (points === null) return "points";
    return { title, status, description, points: points ?? [] };
  });
}

function parseSkillCategories(value: unknown) {
  return parseList<SkillCategoryItem>("Skill Categories", value, (entry) => {
    const name = requiredString(entry, "name");
    if (name === null) return "name";
    const command = requiredString(entry, "command");
    if (command === null) return "command";
    const summary = requiredString(entry, "summary");
    if (summary === null) return "summary";
    const skills = stringArray(entry, "skills");
    if (skills === null) return "skills";
    return { name, command, summary, skills: skills ?? [] };
  });
}

function parseEducation(value: unknown) {
  return parseList<EducationItem>("Education", value, (entry) => {
    const level = requiredString(entry, "level");
    if (level === null) return "level";
    const institute = requiredString(entry, "institute");
    if (institute === null) return "institute";
    const years = requiredString(entry, "years");
    if (years === null) return "years";
    const grade = requiredString(entry, "grade");
    if (grade === null) return "grade";
    return { level, institute, years, grade };
  });
}

function parseProjects(value: unknown) {
  return parseList<ProjectItem>("Projects", value, (entry) => {
    const title = requiredString(entry, "title");
    if (title === null) return "title";
    const description = requiredString(entry, "description");
    if (description === null) return "description";
    const tech = stringArray(entry, "tech");
    if (tech === null) return "tech";
    const image = requiredString(entry, "image");
    if (image === null) return "image";
    const demoUrl = optionalString(entry, "demoUrl");
    if (demoUrl === null) return "demoUrl";
    const repoUrl = optionalString(entry, "repoUrl");
    if (repoUrl === null) return "repoUrl";
    return {
      title,
      description,
      tech: tech ?? [],
      image,
      ...(demoUrl !== undefined ? { demoUrl } : {}),
      ...(repoUrl !== undefined ? { repoUrl } : {}),
    };
  });
}

function parseCertifications(value: unknown) {
  return parseList<CertificationItem>("Certifications", value, (entry) => {
    const title = requiredString(entry, "title");
    if (title === null) return "title";
    const issuer = requiredString(entry, "issuer");
    if (issuer === null) return "issuer";
    const date = requiredString(entry, "date");
    if (date === null) return "date";
    const details = optionalString(entry, "details");
    if (details === null) return "details";
    const certificateUrl = optionalString(entry, "certificateUrl");
    if (certificateUrl === null) return "certificateUrl";
    const verificationUrl = optionalString(entry, "verificationUrl");
    if (verificationUrl === null) return "verificationUrl";
    const credentialUrl = optionalString(entry, "credentialUrl");
    if (credentialUrl === null) return "credentialUrl";
    const skills = stringArray(entry, "skills");
    if (skills === null) return "skills";
    return {
      title,
      issuer,
      date,
      ...(details !== undefined ? { details } : {}),
      ...(skills !== undefined ? { skills } : {}),
      ...(certificateUrl !== undefined ? { certificateUrl } : {}),
      ...(verificationUrl !== undefined ? { verificationUrl } : {}),
      ...(credentialUrl !== undefined ? { credentialUrl } : {}),
    };
  });
}

const TRAINING_TYPES = ["Training", "Internship", "Job"] as const;

function parseTraining(value: unknown) {
  return parseList<TrainingItem>("Training", value, (entry) => {
    const title = requiredString(entry, "title");
    if (title === null) return "title";
    const organization = requiredString(entry, "organization");
    if (organization === null) return "organization";
    const description = requiredString(entry, "description");
    if (description === null) return "description";
    const years = optionalString(entry, "years");
    if (years === null) return "years";
    const credentialUrl = optionalString(entry, "credentialUrl");
    if (credentialUrl === null) return "credentialUrl";
    const skills = stringArray(entry, "skills");
    if (skills === null) return "skills";
    const type = entry.type;
    if (
      typeof type !== "string" ||
      !(TRAINING_TYPES as readonly string[]).includes(type)
    ) {
      return "type";
    }
    return {
      title,
      organization,
      type: type as TrainingItem["type"],
      description,
      skills: skills ?? [],
      years: years ?? "",
      ...(credentialUrl !== undefined ? { credentialUrl } : {}),
    };
  });
}

function parseBlogPosts(value: unknown) {
  return parseList<BlogPostItem>("Blog Posts", value, (entry) => {
    const title = requiredString(entry, "title");
    if (title === null) return "title";
    const slug = requiredString(entry, "slug");
    if (slug === null) return "slug";
    const date = requiredString(entry, "date");
    if (date === null) return "date";
    const excerpt = requiredString(entry, "excerpt");
    if (excerpt === null) return "excerpt";
    const content = requiredString(entry, "content");
    if (content === null) return "content";
    const tags = stringArray(entry, "tags");
    if (tags === null) return "tags";
    const coverImage = optionalString(entry, "coverImage");
    if (coverImage === null) return "coverImage";
    // Missing published means draft; anything non-boolean is invalid.
    const published = entry.published === undefined ? false : entry.published;
    if (typeof published !== "boolean") return "published";
    return {
      title,
      slug,
      date,
      excerpt,
      content,
      tags: tags ?? [],
      ...(coverImage !== undefined ? { coverImage } : {}),
      published,
    };
  });
}

const PROFILE_FIELDS = [
  "fullName",
  "role",
  "location",
  "bio",
  "email",
  "phone",
  "whatsapp",
  "profilePhoto",
] as const;

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) return unauthorized();

  const content = await getMergedContent();
  return NextResponse.json(content, {
    headers: { "Cache-Control": "no-store" },
  });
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

  const profile: Partial<PortfolioData> = {};
  for (const field of PROFILE_FIELDS) {
    const value = requiredString(body, field);
    if (value === null) {
      return badRequest(`Profile field "${field}" is required.`);
    }
    profile[field] = value;
  }

  const skills = stringArray(body, "skills");
  if (skills === undefined || skills === null) {
    return badRequest("Skills must be a list of text values.");
  }

  // Older saved payloads predate skill categories; fall back to the
  // static defaults rather than rejecting the save.
  const skillCategories =
    body.skillCategories === undefined
      ? portfolioData.skillCategories
      : parseSkillCategories(body.skillCategories);
  if (typeof skillCategories === "string") {
    return badRequest(skillCategories);
  }

  const socials = parseSocials(body.socials);
  if (typeof socials === "string") return badRequest(socials);
  const stats = parseStats(body.stats);
  if (typeof stats === "string") return badRequest(stats);
  const focusAreas = parseFocusAreas(body.focusAreas);
  if (typeof focusAreas === "string") return badRequest(focusAreas);
  const updates = parseUpdates(body.updates);
  if (typeof updates === "string") return badRequest(updates);
  const education = parseEducation(body.education);
  if (typeof education === "string") return badRequest(education);
  const projects = parseProjects(body.projects);
  if (typeof projects === "string") return badRequest(projects);
  const training = parseTraining(body.training);
  if (typeof training === "string") return badRequest(training);
  const certifications = parseCertifications(body.certifications);
  if (typeof certifications === "string") return badRequest(certifications);

  // Older payloads predate the blog; fall back to the static example
  // draft rather than rejecting the save.
  const blogPosts =
    body.blogPosts === undefined
      ? portfolioData.blogPosts
      : parseBlogPosts(body.blogPosts);
  if (typeof blogPosts === "string") return badRequest(blogPosts);

  // Older payloads predate the watermark toggle; fall back to the
  // static default rather than rejecting the save.
  const showInProgressWatermark =
    body.showInProgressWatermark === undefined
      ? portfolioData.showInProgressWatermark
      : body.showInProgressWatermark;
  if (typeof showInProgressWatermark !== "boolean") {
    return badRequest("IN PROGRESS watermark setting must be on or off.");
  }

  // Older payloads predate CV management; empty means the bundled
  // static CV is used.
  const cvUrl =
    body.cvUrl === undefined ? portfolioData.cvUrl : body.cvUrl;
  if (typeof cvUrl !== "string") {
    return badRequest("CV URL must be text (leave empty for the built-in CV).");
  }

  const content: PortfolioData = {
    ...(profile as Pick<PortfolioData, (typeof PROFILE_FIELDS)[number]>),
    socials,
    stats,
    focusAreas,
    updates,
    skills,
    skillCategories,
    education,
    projects,
    training,
    certifications,
    blogPosts,
    // Code-only flag; never editable from the panel.
    hasMacbookModel: portfolioData.hasMacbookModel,
    showInProgressWatermark,
    cvUrl,
  };

  try {
    await saveStoredContent(content);
  } catch (error) {
    // Authenticated admin only: surface the storage error so setup
    // problems (table, key, URL) can be diagnosed from the panel.
    const message =
      error instanceof Error ? error.message : "Could not save content.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
