import type { Metadata } from "next";
import { Space_Grotesk, Manrope, JetBrains_Mono } from "next/font/google";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { MouseGlow } from "@/components/ui/mouse-glow";
import { InProgressWatermark } from "@/components/ui/in-progress-watermark";
import "./globals.css";

const headingFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap"
});

const bodyFont = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap"
});

const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap"
});

const SITE_TITLE = "Rizwan Ahmed | DFIR & Secure Engineering Portfolio";
const SITE_DESCRIPTION =
  "Portfolio of Rizwan Ahmed, a digital forensics and cybersecurity focused software engineering student from Mirpur, AJK — DFIR projects, endpoint artifact analysis, evidence management, and secure software engineering.";

export const metadata: Metadata = {
  metadataBase: new URL("https://ehram-portfolio.vercel.app"),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: [
    "Rizwan Ahmed",
    "Digital Forensics",
    "DFIR",
    "Cybersecurity",
    "Secure Software Engineering",
    "Endpoint Forensics"
  ],
  authors: [{ name: "Rizwan Ahmed" }],
  robots: {
    index: true,
    follow: true
  },
  // Google Search Console ownership check: paste the code Google gives
  // (the content value of its google-site-verification meta tag) here.
  verification: { google: "V2kTEcaPwuali10I7JUirWzVV9CKTkEZkoCrhW6hkaY" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Rizwan Ahmed — DFIR Portfolio",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/ra/profile_Pic.png",
        width: 460,
        height: 460,
        alt: "Rizwan Ahmed"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/ra/profile_Pic.png"]
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${headingFont.variable} ${bodyFont.variable} ${monoFont.variable} bg-surface-950 text-zinc-100 antialiased`}
      >
        <ThemeProvider>
          <InProgressWatermark />
          <ScrollProgress />
          <MouseGlow />
          <Navbar />
          <main>{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
