import type { Metadata } from "next";
import { Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ConsoleEasterEgg } from "@/components/ConsoleEasterEgg";

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Kushal Sharma — Control Room | Backend & AI Systems Engineer",
  description:
    "Final-year CS student. Ships agents and backends that survive real users. 3 hackathon wins (1st of 700+ at Hack O'Clock), 100+ concurrent users on NERV, 5,000+ students served.",
  keywords: [
    "Kushal Sharma",
    "Backend Engineer",
    "AI Engineer",
    "LangGraph",
    "FastAPI",
    "Next.js",
    "Portfolio",
  ],
  openGraph: {
    title: "Kushal Sharma — Control Room",
    description:
      "Final-year CS student. Ships agents and backends that survive real users.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kushal Sharma — Control Room",
    description:
      "Final-year CS student. Ships agents and backends that survive real users.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="light"
      className={`${jetbrainsMono.variable} ${instrumentSerif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-[var(--bg)] text-[var(--text)] selection:bg-[var(--amber)] selection:text-[#0B0B0A]">
        {/*
          VIEW-SOURCE NOTE FOR ENGINEERS:
          Built by Kushal Sharma — Next.js App Router + FastAPI + FAISS.
          Endpoints: GET /api/me | GET /api/telemetry | GET /status | POST /api/ask
          Try: curl -A "curl/8.0" https://<host>/
          Contact: kushalsharm4345@gmail.com
        */}
        <ConsoleEasterEgg />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
