import type { ReactNode } from "react";

/**
 * Renders write-up content written in the admin panel's simple format:
 *   blank line        -> new paragraph
 *   "## Heading"      -> heading
 *   "- item"          -> bullet list item (consecutive lines group)
 *   "> note"          -> quote / callout block
 * Everything is rendered as React text, so post content can never
 * inject markup into the page.
 */
export function PostContent({ content }: { content: string }) {
  const blocks: ReactNode[] = [];
  let paragraph: string[] = [];
  let bullets: string[] = [];
  let quote: string[] = [];
  let key = 0;

  function flushParagraph() {
    if (paragraph.length === 0) return;
    blocks.push(
      <p key={key++} className="leading-relaxed text-zinc-200">
        {paragraph.join(" ")}
      </p>
    );
    paragraph = [];
  }

  function flushBullets() {
    if (bullets.length === 0) return;
    blocks.push(
      <ul key={key++} className="space-y-2">
        {bullets.map((item, index) => (
          <li key={index} className="flex gap-3 leading-relaxed text-zinc-200">
            <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent-400" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    );
    bullets = [];
  }

  function flushQuote() {
    if (quote.length === 0) return;
    blocks.push(
      <blockquote
        key={key++}
        className="rounded-r-2xl border-l-2 border-accent-400 bg-accent-500/10 px-5 py-4 leading-relaxed text-zinc-100"
      >
        {quote.join(" ")}
      </blockquote>
    );
    quote = [];
  }

  function flushAll() {
    flushParagraph();
    flushBullets();
    flushQuote();
  }

  for (const rawLine of content.split("\n")) {
    const line = rawLine.trim();
    if (line === "") {
      flushAll();
    } else if (line.startsWith("## ")) {
      flushAll();
      blocks.push(
        <h2 key={key++} className="pt-4 text-2xl leading-snug text-zinc-50">
          {line.slice(3).trim()}
        </h2>
      );
    } else if (line.startsWith("- ")) {
      flushParagraph();
      flushQuote();
      bullets.push(line.slice(2).trim());
    } else if (line.startsWith("> ")) {
      flushParagraph();
      flushBullets();
      quote.push(line.slice(2).trim());
    } else {
      flushBullets();
      flushQuote();
      paragraph.push(line);
    }
  }
  flushAll();

  return <div className="space-y-5">{blocks}</div>;
}
