import type { Metadata } from "next";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import "./globals.css";

/* Outside In typefaces (brand guidelines §04), self-hosted at build time: no requests to Google at runtime. */
const sans = Inter_Tight({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--cc-face-sans", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--cc-face-serif", display: "swap" });

// Pages depend on the demo passcode and today's date, so nothing is prerendered at build time.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Online · The Outside In",
  description: "AI-powered business growth and marketing operating system.",
  robots: { index: false, follow: false }, // team demo: keep it out of search engines
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-NZ" className={`${sans.variable} ${serif.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
