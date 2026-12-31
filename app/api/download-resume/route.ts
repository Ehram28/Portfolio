import { promises as fs } from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { getMergedContent } from "@/lib/content-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  // If the owner uploaded a CV in the admin panel, send visitors to
  // that file; otherwise serve the bundled static CV below.
  try {
    const { cvUrl } = await getMergedContent();
    if (cvUrl) {
      return NextResponse.redirect(cvUrl, 307);
    }
  } catch {
    // Fall through to the static file.
  }

  try {
    const filePath = path.join(
      process.cwd(),
      "public",
      "resume",
      "rizwan-ahmed-cv.pdf"
    );
    const fileBuffer = await fs.readFile(filePath);

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="Rizwan-Ahmed-CV.pdf"',
        "Cache-Control": "public, max-age=3600"
      }
    });
  } catch {
    return NextResponse.json({ error: "Resume file not found." }, { status: 404 });
  }
}
