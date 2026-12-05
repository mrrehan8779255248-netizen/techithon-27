import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Database } from "@/types/database";

export type EventCategoryRow = Database["public"]["Tables"]["event_categories"]["Row"];
export type EventRow = Database["public"]["Tables"]["events"]["Row"];
export type EventScheduleRow = Database["public"]["Tables"]["event_schedules"]["Row"];
export type AnnouncementRow = Database["public"]["Tables"]["announcements"]["Row"];
export type GameRow = Database["public"]["Tables"]["games"]["Row"];
export type LeaderboardRow = Database["public"]["Tables"]["leaderboard_entries"]["Row"];
export type WinnerRow = Database["public"]["Tables"]["winners"]["Row"];
export type SponsorRow = Database["public"]["Tables"]["sponsors"]["Row"];
export type GalleryRow = Database["public"]["Tables"]["gallery"]["Row"];

export interface FestivalInfoSetting {
  name: string;
  edition: string;
  tagline: string;
  subtitle: string;
  start_date: string;
  end_date: string;
  date_display: string;
  venue: string;
  is_date_confirmed: boolean;
  registration_open: boolean;
}

export interface UniversityInfoSetting {
  name: string;
  location: string;
  tagline: string;
  description: string;
  website_url: string;
  highlights: string[];
}

export interface ContactInfoSetting {
  email: string;
  phone: string;
  address: string;
  is_verified: boolean;
  socials: {
    instagram?: string;
    linkedin?: string;
    github?: string;
    youtube?: string;
  };
}

export interface CustomRegistrationField {
  id: string;
  label: string;
  type: "text" | "select";
  placeholder?: string;
  options?: string[];
  required: boolean;
}

export interface SiteSettingsMap {
  festival_info: FestivalInfoSetting;
  university_info: UniversityInfoSetting;
  contact_info: ContactInfoSetting;
  registration_custom_fields: CustomRegistrationField[];
}

const DEFAULT_SETTINGS: SiteSettingsMap = {
  festival_info: {
    name: "TECHITHON'27",
    edition: "2027",
    tagline: "WHERE INNOVATION MEETS IMAGINATION.",
    subtitle: "Explore technology. Challenge possibilities. Build the future.",
    start_date: "2027-02-18T09:00:00+05:30",
    end_date: "2027-02-20T18:00:00+05:30",
    date_display: "February 18–20, 2027 (Configurable Placeholder)",
    venue: "Atharva University Campus, Malad West, Mumbai (Configurable Placeholder)",
    is_date_confirmed: false,
    registration_open: true,
  },
  university_info: {
    name: "Atharva University",
    location: "Mumbai, Maharashtra, India",
    tagline: "Empowering Innovation, Research, and Engineering Excellence",
    description:
      "Atharva University, Mumbai fosters a vibrant academic ecosystem rooted in hands-on engineering, applied research, interdisciplinary collaboration, and student-led technological innovation.",
    website_url: "https://atharvauniversity.edu.in",
    highlights: [
      "Dedicated innovation labs and project incubation spaces",
      "Student-driven technical chapters and engineering communities",
      "Industry-aligned curriculum across Computing, AI, Electronics, and Design",
      "Collaborative campus environment supporting hackathons and exhibitions",
    ],
  },
  contact_info: {
    email: "techithon@atharvauniversity.edu.in (Placeholder)",
    phone: "+91 022 0000 0000 (Placeholder)",
    address: "Atharva Educational Complex, Malad-Marve Road, Malad West, Mumbai, Maharashtra",
    is_verified: false,
    socials: {},
  },
  registration_custom_fields: [],
};

export async function getSiteSettings(): Promise<SiteSettingsMap> {
  "use cache";
  cacheLife("minutes");
  cacheTag("festival-public", "site-settings");

  const supabase = createPublicClient();
  const { data } = await supabase.from("site_settings").select("key, value");

  const map: SiteSettingsMap = { ...DEFAULT_SETTINGS };
  for (const row of data ?? []) {
    if (row.key === "festival_info") {
      map.festival_info = row.value as unknown as FestivalInfoSetting;
    } else if (row.key === "university_info") {
      map.university_info = row.value as unknown as UniversityInfoSetting;
    } else if (row.key === "contact_info") {
      map.contact_info = row.value as unknown as ContactInfoSetting;
    } else if (row.key === "registration_custom_fields") {
      map.registration_custom_fields = row.value as unknown as CustomRegistrationField[];
    }
  }
  return map;
}

export async function getEventCategories(): Promise<EventCategoryRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("festival-public", "events");

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("event_categories")
    .select("*")
    .order("sort_order", { ascending: true });
  return data ?? [];
}

export type EventWithCategory = EventRow & {
  category: EventCategoryRow | null;
};

export async function getEvents(options?: {
  featuredOnly?: boolean;
}): Promise<EventWithCategory[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("festival-public", "events");

  const supabase = createPublicClient();
  let query = supabase
    .from("events")
    .select("*, category:event_categories(*)")
    .eq("is_archived", false)
    .order("event_date", { ascending: true })
    .order("start_time", { ascending: true });

  if (options?.featuredOnly) {
    query = query.eq("is_featured", true);
  }

  const { data } = await query;
  return (data ?? []) as unknown as EventWithCategory[];
}

export async function getEventBySlug(slug: string): Promise<EventWithCategory | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("festival-public", "events");

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("events")
    .select("*, category:event_categories(*)")
    .eq("slug", slug)
    .eq("is_archived", false)
    .maybeSingle();
  return (data as unknown as EventWithCategory) ?? null;
}

export type ScheduleWithEvent = EventScheduleRow & {
  event: Pick<EventRow, "id" | "title" | "slug"> | null;
};

export async function getEventSchedules(): Promise<ScheduleWithEvent[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("festival-public", "schedules");

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("event_schedules")
    .select("*, event:events(id, title, slug)")
    .order("day_number", { ascending: true })
    .order("start_time", { ascending: true });
  return (data ?? []) as unknown as ScheduleWithEvent[];
}

export async function getPublishedAnnouncements(limit = 20): Promise<AnnouncementRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("festival-public", "announcements");

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("announcements")
    .select("*")
    .eq("is_published", true)
    .order("is_pinned", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function getActiveGames(): Promise<GameRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("festival-public", "games");

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("games")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: true });
  return data ?? [];
}

export async function getPublishedWinners(): Promise<
  (WinnerRow & { event: Pick<EventRow, "id" | "title" | "slug"> | null })[]
> {
  "use cache";
  cacheLife("minutes");
  cacheTag("festival-public", "winners");

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("winners")
    .select("*, event:events(id, title, slug)")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .order("position", { ascending: true });
  return (data ?? []) as unknown as (WinnerRow & {
    event: Pick<EventRow, "id" | "title" | "slug"> | null;
  })[];
}

export async function getActiveSponsors(): Promise<SponsorRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("festival-public", "sponsors");

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("sponsors")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  return data ?? [];
}

export async function getApprovedGallery(): Promise<GalleryRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("festival-public", "gallery");

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("gallery")
    .select("*")
    .eq("is_approved", true)
    .order("sort_order", { ascending: true });
  return data ?? [];
}

export async function getLeaderboardEntries(
  scope: "overall" | "event" | "daily_challenge" | "game" = "overall",
  limit = 50
): Promise<LeaderboardRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("festival-public", "leaderboard");

  const supabase = createPublicClient();
  const { data } = await supabase
    .from("leaderboard_entries")
    .select("*")
    .eq("scope", scope)
    .order("points", { ascending: false })
    .limit(limit);
  return data ?? [];
}

