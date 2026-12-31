"use client";

import Link from "next/link";
import { BlogCard } from "@/components/blog/blog-card";
import { publishedPosts } from "@/lib/blog";
import { useLiveContentWithStatus } from "@/lib/use-live-content";

export function BlogSection() {
  const { content, loaded } = useLiveContentWithStatus();
  const posts = publishedPosts(content.blogPosts ?? []);
  const latest = posts.slice(0, 3);

  return (
    <section id="blog" className="section-divider section-shell">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="section-kicker">Write-ups</p>
          <h2 className="section-title">Notes from the lab</h2>
        </div>
        {posts.length > 3 ? (
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-200 transition hover:border-accent-400 hover:bg-accent-500/10 hover:text-accent-300"
          >
            View all write-ups <span aria-hidden="true">→</span>
          </Link>
        ) : null}
      </div>

      {!loaded ? (
        <div className="glass-panel mt-10 p-8 text-center">
          <p className="text-sm text-zinc-400">Loading write-ups…</p>
        </div>
      ) : latest.length === 0 ? (
        <div className="glass-panel mt-10 p-8 text-center md:p-10">
          <p className="mono text-[11px] uppercase tracking-[0.18em] text-accent-300">
            Case notes pending
          </p>
          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-zinc-300">
            Write-ups coming soon — lab notes and DFIR walkthroughs will
            land here.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {latest.map((post, index) => (
            <BlogCard key={post.slug} post={post} index={index} />
          ))}
        </div>
      )}
    </section>
  );
}
