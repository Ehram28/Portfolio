import type { Metadata } from "next";

// The blog list page is a client component, so its metadata lives here.
// Individual posts override this via generateMetadata in [slug]/page.tsx.
export const metadata: Metadata = {
  title: "Write-ups | Rizwan Ahmed",
  description:
    "DFIR lab notes, endpoint artifact walkthroughs, and lessons from building digital forensics tools — write-ups by Rizwan Ahmed.",
  openGraph: {
    type: "website",
    url: "/blog",
    title: "Write-ups | Rizwan Ahmed",
    description:
      "DFIR lab notes, endpoint artifact walkthroughs, and lessons from building digital forensics tools — write-ups by Rizwan Ahmed."
  }
};

export default function BlogLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
