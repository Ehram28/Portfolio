"use client";

import { useEffect, useState } from "react";
import { portfolioData, type PortfolioData } from "@/lib/portfolio-data";

export type LiveContent = PortfolioData;

const fallback: LiveContent = portfolioData;

const STRING_KEYS = [
  "fullName",
  "role",
  "location",
  "bio",
  "email",
  "phone",
  "whatsapp",
  "profilePhoto",
  "cvUrl",
] as const;

const ARRAY_KEYS = [
  "socials",
  "stats",
  "focusAreas",
  "updates",
  "skills",
  "education",
  "projects",
  "training",
  "certifications",
] as const;

// Overlay fetched content on the static defaults, key by key, so a
// partial or malformed response can never blank out a section.
function mergeLive(data: Partial<PortfolioData>): LiveContent {
  const merged: LiveContent = { ...fallback };
  for (const key of STRING_KEYS) {
    const value = data[key];
    if (typeof value === "string" && value !== "") merged[key] = value;
  }
  for (const key of ARRAY_KEYS) {
    const value = data[key];
    if (Array.isArray(value)) {
      (merged as Record<string, unknown>)[key] = value;
    }
  }
  // Skill categories drive the evidence board; an empty stored list
  // (e.g. saved before this field existed) keeps the static defaults
  // instead of blanking the section.
  if (
    Array.isArray(data.skillCategories) &&
    data.skillCategories.length > 0
  ) {
    merged.skillCategories = data.skillCategories;
  }
  // Same guard for blog posts: an empty stored list keeps the static
  // example draft (unpublished) instead of an empty section state
  // with nothing for the owner to edit from.
  if (Array.isArray(data.blogPosts) && data.blogPosts.length > 0) {
    merged.blogPosts = data.blogPosts;
  }
  // Booleans are taken as-is: a stored false must win over the static
  // true default (unlike empty strings, false is a real setting).
  if (typeof data.showInProgressWatermark === "boolean") {
    merged.showInProgressWatermark = data.showInProgressWatermark;
  }
  return merged;
}

// Shared across sections so /api/content is fetched once per page load.
let cached: LiveContent | null = null;
let inflight: Promise<LiveContent> | null = null;
// True once a fetch attempt has finished (success or failure), so
// pages can tell "still loading" apart from "genuinely not found".
let attempted = false;

function fetchLiveContent(): Promise<LiveContent> {
  if (cached) return Promise.resolve(cached);
  if (!inflight) {
    inflight = fetch("/api/content", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("content request failed");
        const data = (await response.json()) as Partial<PortfolioData>;
        cached = mergeLive(data);
        return cached;
      })
      .catch(() => fallback)
      .finally(() => {
        attempted = true;
        inflight = null;
      });
  }
  return inflight;
}

export function useLiveContent(): LiveContent {
  return useLiveContentWithStatus().content;
}

/**
 * Like useLiveContent, but also reports whether the live fetch has
 * finished. Until then `content` is the static fallback, so blog
 * pages use this to avoid flashing "not found" / "coming soon"
 * before database posts arrive.
 */
export function useLiveContentWithStatus(): {
  content: LiveContent;
  loaded: boolean;
} {
  const [content, setContent] = useState<LiveContent>(cached ?? fallback);
  const [loaded, setLoaded] = useState(attempted);

  useEffect(() => {
    let cancelled = false;
    fetchLiveContent().then((live) => {
      if (!cancelled) {
        setContent(live);
        setLoaded(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { content, loaded };
}
