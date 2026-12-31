"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { PostContent } from "@/components/blog/post-content";
import { formatPostDate, readingTimeMinutes } from "@/lib/blog";
import { useLiveContentWithStatus } from "@/lib/use-live-content";

export default function BlogPostPage() {
  const params = useParams<{ slug: string }>();
  const slug = decodeURIComponent(params.slug ?? "");
  const { content, loaded } = useLiveContentWithStatus();
  const post = (content.blogPosts ?? []).find(
    (item) => item.published && item.slug === slug
  );

  return (
    <section className="section-divider relative overflow-hidden py-8">
      <div className="pointer-events-none absolute inset-0 grid-overlay opacity-30" />
      <div className="section-shell relative py-12">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-300 transition hover:text-accent-300"
          >
            <span aria-hidden="true">←</span> All write-ups
          </Link>

          {!loaded ? (
            <div className="glass-panel mt-10 p-8 text-center">
              <p className="text-sm text-zinc-400">Loading write-up…</p>
            </div>
          ) : !post ? (
            <div className="glass-panel mt-10 p-8 text-center md:p-10">
              <p className="section-kicker">Write-ups</p>
              <h1 className="section-title mt-2">Write-up not found</h1>
              <p className="mx-auto mt-3 max-w-xl leading-relaxed text-zinc-300">
                This write-up does not exist, or it has not been published
                yet.
              </p>
              <Link href="/blog" className="button-outline mt-6">
                Browse write-ups
              </Link>
            </div>
          ) : (
            <article className="mt-10">
              {post.coverImage ? (
                // Plain img on purpose: cover URLs can come from admin
                // upload or any pasted link, not only allowed hosts.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.coverImage}
                  alt=""
                  className="aspect-video w-full rounded-3xl border border-white/10 object-cover"
                />
              ) : null}
              <p className="mono mt-8 text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                {formatPostDate(post.date)} ·{" "}
                {readingTimeMinutes(post.content)} min read
              </p>
              <h1 className="mt-3 text-3xl leading-tight md:text-4xl">
                {post.title}
              </h1>
              {post.excerpt ? (
                <p className="mt-4 text-lg leading-relaxed text-zinc-300">
                  {post.excerpt}
                </p>
              ) : null}
              {post.tags.length > 0 ? (
                <div className="mt-5 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-accent-400/30 bg-accent-500/10 px-3 py-1 text-[11px] uppercase tracking-[0.08em] text-accent-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              ) : null}
              <div className="mt-8 border-t border-white/10 pt-8">
                <PostContent content={post.content} />
              </div>
              <div className="mt-12 border-t border-white/10 pt-8">
                <Link href="/blog" className="button-outline">
                  ← More write-ups
                </Link>
              </div>
            </article>
          )}
        </div>
      </div>
    </section>
  );
}
