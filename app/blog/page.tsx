"use client";

import Link from "next/link";
import { BlogCard } from "@/components/blog/blog-card";
import { publishedPosts } from "@/lib/blog";
import { useLiveContentWithStatus } from "@/lib/use-live-content";

export default function BlogPage() {
  const { content, loaded } = useLiveContentWithStatus();
  const posts = publishedPosts(content.blogPosts ?? []);

  return (
    <section className="section-divider relative overflow-hidden py-8">
      <div className="pointer-events-none absolute inset-0 grid-overlay opacity-30" />
      <div className="section-shell relative py-12">
        <Link
          href="/#blog"
          className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-300 transition hover:text-accent-300"
        >
          <span aria-hidden="true">←</span> Back to home
        </Link>
        <p className="section-kicker mt-8">Write-ups</p>
        <h1 className="section-title">Notes from the lab</h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-zinc-300">
          Lab notes, artifact walkthroughs, and lessons from building DFIR
          tools — written as I learn them.
        </p>

        {!loaded ? (
          <div className="glass-panel mt-10 p-8 text-center">
            <p className="text-sm text-zinc-400">Loading write-ups…</p>
          </div>
        ) : posts.length === 0 ? (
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
            {posts.map((post, index) => (
              <BlogCard key={post.slug} post={post} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
