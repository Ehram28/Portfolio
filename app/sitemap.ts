import type { MetadataRoute } from "next";
import { publishedPosts } from "@/lib/blog";
import { getMergedContent } from "@/lib/content-store";

const SITE_URL = "https://ehram-portfolio.vercel.app";

// Blog posts live in the database, so the sitemap is built per request.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/cv`, changeFrequency: "monthly", priority: 0.5 },
  ];

  try {
    const content = await getMergedContent();
    const postRoutes: MetadataRoute.Sitemap = publishedPosts(
      content.blogPosts ?? []
    ).map((post) => ({
      url: `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`,
      lastModified: post.date,
      changeFrequency: "monthly",
      priority: 0.7,
    }));
    return [...staticRoutes, ...postRoutes];
  } catch {
    // Content store unreachable: still serve the static routes.
    return staticRoutes;
  }
}
