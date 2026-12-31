import type { BlogPostItem } from "@/lib/portfolio-data";

/** Published posts, newest first (dates are YYYY-MM-DD strings). */
export function publishedPosts(posts: BlogPostItem[]): BlogPostItem[] {
  return posts
    .filter((post) => post.published)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function readingTimeMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** "2026-12-31" -> "31 Dec 2026"; anything else is shown as typed. */
export function formatPostDate(date: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  if (!match) return date;
  const month = MONTHS[Number(match[2]) - 1];
  if (!month) return date;
  return `${Number(match[3])} ${month} ${match[1]}`;
}
