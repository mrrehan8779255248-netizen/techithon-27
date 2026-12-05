import type { MetadataRoute } from "next";
import { getEvents } from "@/lib/services/festival-data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const events = await getEvents();

  const staticRoutes = [
    "",
    "/about",
    "/university",
    "/events",
    "/schedule",
    "/games",
    "/leaderboard",
    "/winners",
    "/sponsors",
    "/register",
    "/contact",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  const eventRoutes = events.map((event) => ({
    url: `${baseUrl}/events/${event.slug}`,
    lastModified: new Date(event.updated_at),
    changeFrequency: "daily" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...eventRoutes];
}
