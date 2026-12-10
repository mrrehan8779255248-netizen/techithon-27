import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Database } from "@/types/database";
import {
  EVENT_CATEGORIES,
  FESTIVAL_EVENTS,
  FESTIVAL_GALLERY,
  FESTIVAL_GAMES,
  FESTIVAL_SCHEDULES,
  FESTIVAL_SPONSORS,
  SITE_SETTINGS,
  type EventCategoryRow,
  type EventWithCategory,
  type GalleryItem,
  type GameConfigItem,
  type ScheduleSlot,
  type SiteSettingsMap,
  type SponsorItem,
} from "@/config/festival";

export type {
  CustomRegistrationField,
  EventCategoryRow,
  EventWithCategory,
  FestivalInfoSetting,
  SiteSettingsMap,
  UniversityInfoSetting,
  ContactInfoSetting,
} from "@/config/festival";

export type GameRow = GameConfigItem;
export type SponsorRow = SponsorItem;
export type GalleryRow = GalleryItem;
export type ScheduleWithEvent = ScheduleSlot;
export type UserGameScoreRow = Database["public"]["Tables"]["user_game_scores"]["Row"];

export interface LeaderboardRow {
  id: string;
  user_id: string;
  display_name: string;
  registration_code: string | null;
  game_slug: string;
  game_title: string;
  game_type: string;
  points: number;
  achievement: string | null;
}

export async function getSiteSettings(): Promise<SiteSettingsMap> {
  return SITE_SETTINGS;
}

export async function getEventCategories(): Promise<EventCategoryRow[]> {
  return EVENT_CATEGORIES;
}

export async function getEvents(options?: {
  featuredOnly?: boolean;
}): Promise<EventWithCategory[]> {
  if (options?.featuredOnly) {
    return FESTIVAL_EVENTS.filter((e) => e.is_featured);
  }
  return FESTIVAL_EVENTS;
}

export async function getEventBySlug(
  slug: string
): Promise<EventWithCategory | null> {
  return FESTIVAL_EVENTS.find((e) => e.slug === slug) ?? null;
}

export async function getEventSchedules(): Promise<ScheduleWithEvent[]> {
  return FESTIVAL_SCHEDULES;
}

export async function getActiveGames(): Promise<GameRow[]> {
  return FESTIVAL_GAMES;
}

export async function getActiveSponsors(): Promise<SponsorRow[]> {
  return FESTIVAL_SPONSORS;
}

export async function getApprovedGallery(): Promise<GalleryRow[]> {
  return FESTIVAL_GALLERY;
}

/**
 * Fetches live user scores strictly from public.user_game_scores (no seeded clutter).
 */
export async function getLeaderboardEntries(
  scope: "overall" | "daily_challenge" | "game" = "overall",
  limit = 50
): Promise<LeaderboardRow[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("leaderboard");

  const supabase = createPublicClient();
  let query = supabase
    .from("user_game_scores")
    .select("*")
    .order("best_score", { ascending: false })
    .limit(limit * 3);

  if (scope === "daily_challenge") {
    query = query.eq("game_slug", "daily-challenge");
  }

  const { data } = await query;
  const rows = data ?? [];

  if (scope === "overall") {
    const byUser = new Map<string, LeaderboardRow>();
    for (const r of rows) {
      const existing = byUser.get(r.user_id);
      if (existing) {
        existing.points += r.best_score;
      } else {
        byUser.set(r.user_id, {
          id: r.user_id,
          user_id: r.user_id,
          display_name: r.display_name,
          registration_code: r.registration_code,
          game_slug: "overall",
          game_title: "Overall Festival Score",
          game_type: "overall",
          points: r.best_score,
          achievement: "Verified TECHITHON'27 Challenger",
        });
      }
    }
    return Array.from(byUser.values())
      .sort((a, b) => b.points - a.points)
      .slice(0, limit);
  }

  return rows.slice(0, limit).map((r) => ({
    id: r.id,
    user_id: r.user_id,
    display_name: r.display_name,
    registration_code: r.registration_code,
    game_slug: r.game_slug,
    game_title: r.game_title,
    game_type: r.game_type,
    points: r.best_score,
    achievement: r.game_title,
  }));
}
