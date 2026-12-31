import { NextResponse } from "next/server";
import { getMergedContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";

// Public: everything returned here is already rendered on the site.
export async function GET() {
  const content = await getMergedContent();
  return NextResponse.json(content, {
    headers: { "Cache-Control": "no-store" },
  });
}
