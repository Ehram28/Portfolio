"use client";

import { useEffect, useState } from "react";
import {
  portfolioData,
  type CertificationItem,
  type TrainingItem,
} from "@/lib/portfolio-data";

export type LiveContent = {
  certifications: CertificationItem[];
  training: TrainingItem[];
};

const fallback: LiveContent = {
  certifications: portfolioData.certifications,
  training: portfolioData.training,
};

// Shared across sections so /api/content is fetched once per page load.
let cached: LiveContent | null = null;
let inflight: Promise<LiveContent> | null = null;

function fetchLiveContent(): Promise<LiveContent> {
  if (cached) return Promise.resolve(cached);
  if (!inflight) {
    inflight = fetch("/api/content", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("content request failed");
        const data = (await response.json()) as Partial<LiveContent>;
        cached = {
          certifications: Array.isArray(data.certifications)
            ? data.certifications
            : fallback.certifications,
          training: Array.isArray(data.training)
            ? data.training
            : fallback.training,
        };
        return cached;
      })
      .catch(() => fallback)
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export function useLiveContent(): LiveContent {
  const [content, setContent] = useState<LiveContent>(cached ?? fallback);

  useEffect(() => {
    let cancelled = false;
    fetchLiveContent().then((live) => {
      if (!cancelled) setContent(live);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return content;
}
