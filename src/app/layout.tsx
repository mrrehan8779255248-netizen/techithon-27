import type { Metadata } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "TECHITHON'27 | Atharva University Annual Technology Festival",
    template: "%s | TECHITHON'27",
  },
  description:
    "Official technology festival platform of Atharva University, Mumbai. Where Innovation Meets Imagination — technical competitions, hackathons, robotics, interactive games, live leaderboards, and official results.",
  keywords: [
    "TECHITHON'27",
    "TECHITHON 2027",
    "Atharva University",
    "Mumbai Tech Fest",
    "College Hackathon",
    "Engineering Festival",
  ],
  openGraph: {
    title: "TECHITHON'27 — Where Innovation Meets Imagination",
    description:
      "Annual Technology Festival organized by Atharva University, Mumbai. Explore events, register with Google OAuth 2.0, compete in challenges, and track live leaderboards.",
    type: "website",
    locale: "en_IN",
    siteName: "TECHITHON'27",
  },
  twitter: {
    card: "summary_large_image",
    title: "TECHITHON'27 | Atharva University, Mumbai",
    description: "Where Innovation Meets Imagination. Explore technical events, games, and live leaderboards.",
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
      className={`dark ${spaceGrotesk.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
