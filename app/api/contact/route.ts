import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const MAX_NAME_LENGTH = 80;
const MAX_EMAIL_LENGTH = 160;
const MAX_SUBJECT_LENGTH = 140;
const MAX_MESSAGE_LENGTH = 2500;

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

async function getClientIpAsync() {
  const headerStore = await headers();
  const forwardedFor = headerStore.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  return headerStore.get("x-real-ip") ?? "unknown-ip";
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;

    if (!payload) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const name = asString(payload.name);
    const email = asString(payload.email);
    const subject = asString(payload.subject) || "Portfolio Contact";
    const message = asString(payload.message);
    const company = asString(payload.company);

    // Honeypot: bots fill the hidden "company" field; pretend success.
    if (company.length > 0) {
      return NextResponse.json({ message: "Message sent successfully." });
    }

    // Validate before rate limiting so bad requests don't burn quota.
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Name, email, and message are required." },
        { status: 400 }
      );
    }

    if (
      name.length > MAX_NAME_LENGTH ||
      email.length > MAX_EMAIL_LENGTH ||
      subject.length > MAX_SUBJECT_LENGTH ||
      message.length > MAX_MESSAGE_LENGTH
    ) {
      return NextResponse.json(
        { error: "Please keep your message concise and try again." },
        { status: 400 }
      );
    }

    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!validEmail) {
      return NextResponse.json(
        { error: "Please provide a valid email." },
        { status: 400 }
      );
    }

    const ip = await getClientIpAsync();
    const rateLimit = checkRateLimit(ip);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(rateLimit.retryAfter) }
        }
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.CONTACT_TO_EMAIL ?? "ehram0506@gmail.com";

    if (!resendApiKey) {
      return NextResponse.json(
        {
          error:
            "Email service is not configured yet. Please use the direct email link on this page."
        },
        { status: 500 }
      );
    }

    // Resend free tier without a verified domain sends from
    // onboarding@resend.dev and can deliver to the account owner's email.
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        from: "Portfolio Contact <onboarding@resend.dev>",
        to: [toEmail],
        reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text: `Name: ${name}\nEmail: ${email}\n\n${message}`
      })
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to send message. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ message: "Message sent successfully." });
  } catch {
    return NextResponse.json(
      { error: "Failed to send message. Please try again." },
      { status: 500 }
    );
  }
}
