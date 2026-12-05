import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["500", "600", "700"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "600"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ??
      process.env.NEXT_PUBLIC_APP_URL ??
      "https://techithon-27.vercel.app"
  ),
  title: {
    default: "TECHITHON'27 | Atharva University, Mumbai",
    template: "%s | TECHITHON'27",
  },
  description:
    "TECHITHON'27 — WHERE INNOVATION MEETS IMAGINATION. Official technology festival platform of Atharva University, Mumbai.",
  keywords: [
    "TECHITHON'27",
    "Atharva University",
    "Mumbai",
    "Technology Festival",
    "Hackathon",
    "Robotics",
    "AI Showcase",
  ],
  openGraph: {
    title: "TECHITHON'27 | Atharva University, Mumbai",
    description:
      "WHERE INNOVATION MEETS IMAGINATION. Annual Technology Festival organized by Atharva University, Mumbai.",
    type: "website",
    locale: "en_IN",
    siteName: "TECHITHON'27",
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
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#FFFFFF] font-sans text-[#172554] antialiased">
        {children}
      </body>
    </html>
  );
}
