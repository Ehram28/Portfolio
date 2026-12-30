import { NextResponse } from "next/server";
import { getMergedContent } from "@/lib/content-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await getMergedContent();
  return NextResponse.json(
    {
      certifications: content.certifications,
      training: content.training,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
