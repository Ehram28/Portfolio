"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { BlogPostItem } from "@/lib/portfolio-data";
import { formatPostDate, readingTimeMinutes } from "@/lib/blog";

export function BlogCard({ post, index = 0 }: { post: BlogPostItem; index?: number }) {
  const href = `/blog/${post.slug}`;
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="glass-panel interactive-lift flex h-full flex-col overflow-hidden"
    >
      {post.coverImage ? (
        <Link href={href} className="block" aria-label={post.title} tabIndex={-1}>
          {/* Plain img on purpose: cover URLs can come from admin upload
              or any pasted link, not only next/image's allowed hosts. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.coverImage}
            alt=""
            className="aspect-video w-full border-b border-white/10 object-cover"
          />
        </Link>
      ) : null}
      <div className="flex flex-1 flex-col p-6">
        <p className="mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
          {formatPostDate(post.date)} · {readingTimeMinutes(post.content)} min read
        </p>
        <h3 className="mt-3 text-xl leading-snug">
          <Link href={href} className="transition hover:text-accent-300">
            {post.title}
          </Link>
        </h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-300">
          {post.excerpt}
        </p>
        {post.tags.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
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
        <Link
          href={href}
          className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-300 transition hover:text-accent-200"
        >
          Read write-up <span aria-hidden="true">→</span>
        </Link>
      </div>
    </motion.article>
  );
}
