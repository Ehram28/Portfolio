import type { Metadata } from "next";
import { BlogPostView } from "@/components/blog/blog-post-view";
import { getMergedContent } from "@/lib/content-store";

type PageProps = {
  params: Promise<{ slug: string }>;
};

// Posts live in the database; read the published one server-side so
// search engines and social previews get the real title and excerpt.
// Unknown/unpublished slugs fall back to the site defaults from the
// root layout (the client view shows its "not found" state).
export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const content = await getMergedContent();
    const post = (content.blogPosts ?? []).find(
      (item) => item.published && item.slug === decodeURIComponent(slug)
    );
    if (!post) return {};

    const title = `${post.title} | Rizwan Ahmed`;
    const description = post.excerpt || undefined;
    return {
      title,
      description,
      keywords: post.tags.length > 0 ? post.tags : undefined,
      openGraph: {
        type: "article",
        url: `/blog/${encodeURIComponent(post.slug)}`,
        title,
        description,
        publishedTime: post.date,
        authors: ["Rizwan Ahmed"],
        tags: post.tags,
        images: post.coverImage ? [{ url: post.coverImage }] : undefined
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: post.coverImage ? [post.coverImage] : undefined
      }
    };
  } catch {
    return {};
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  return <BlogPostView slug={slug} />;
}
