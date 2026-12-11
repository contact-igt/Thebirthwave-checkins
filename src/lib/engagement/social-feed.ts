import {
  instagramOfficialLinks,
  instagramReelsConfig,
  type InstagramReelConfigItem,
} from "../../config/instagram-reels.ts";
import {
  defaultPatientEngagementConfig,
  type EngagementSectionsConfig,
  type InstagramReelItem,
  type PatientEngagementConfig,
  type YouTubeVideoItem,
} from "../../content/patient-engagement.ts";

export interface PublicEngagementData {
  clinicLocation: string;
  website: PatientEngagementConfig["website"];
  youtube: {
    channelName: string;
    channelUrl: string;
  };
  instagram: {
    handle: string;
    profileUrl: string;
    reelsUrl: string;
  };
  sections: EngagementSectionsConfig;
  youtubeVideos: YouTubeVideoItem[];
  instagramReels: InstagramReelItem[];
}

const CACHE_TTL_MS = 30 * 60 * 1000;
const FETCH_TIMEOUT_MS = 1_200;

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

let ytCache: CacheEntry<YouTubeVideoItem[]> | null = null;

function decodeXmlEntities(input: string): string {
  return input
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&apos;", "'");
}

function formatIsoDuration(iso: string): string | undefined {
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!match) return undefined;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  if (!hours && !minutes && !seconds) return undefined;
  const sec = String(seconds).padStart(2, "0");
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, "0")}:${sec}`;
  return `${minutes}:${sec}`;
}

export function loadEngagementConfig(): PatientEngagementConfig {
  const raw = process.env.ENGAGEMENT_CONFIG_JSON?.trim();
  if (!raw) return defaultPatientEngagementConfig;
  try {
    const parsed = JSON.parse(raw) as Partial<PatientEngagementConfig>;
    return {
      clinicLocation: parsed.clinicLocation ?? defaultPatientEngagementConfig.clinicLocation,
      website: { ...defaultPatientEngagementConfig.website, ...parsed.website },
      youtube: { ...defaultPatientEngagementConfig.youtube, ...parsed.youtube },
      instagram: { ...defaultPatientEngagementConfig.instagram, ...parsed.instagram },
      sections: { ...defaultPatientEngagementConfig.sections, ...parsed.sections },
      youtubeVideos: Array.isArray(parsed.youtubeVideos)
        ? parsed.youtubeVideos
        : defaultPatientEngagementConfig.youtubeVideos,
      instagramReels: Array.isArray(parsed.instagramReels)
        ? parsed.instagramReels
        : defaultPatientEngagementConfig.instagramReels,
    };
  } catch {
    return defaultPatientEngagementConfig;
  }
}

async function fetchYouTubeFromApi(channelId: string, apiKey: string): Promise<YouTubeVideoItem[] | null> {
  const searchUrl = new URL("https://www.googleapis.com/youtube/v3/search");
  searchUrl.searchParams.set("part", "snippet");
  searchUrl.searchParams.set("channelId", channelId);
  searchUrl.searchParams.set("order", "date");
  searchUrl.searchParams.set("type", "video");
  searchUrl.searchParams.set("maxResults", "4");
  searchUrl.searchParams.set("key", apiKey);

  const searchRes = await fetch(searchUrl, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    cache: "no-store",
  });
  if (!searchRes.ok) return null;

  const searchData = (await searchRes.json()) as {
    items?: Array<{
      id?: { videoId?: string };
      snippet?: { title?: string; thumbnails?: { high?: { url?: string }; medium?: { url?: string } } };
    }>;
  };
  const ids = (searchData.items ?? [])
    .map((item) => item.id?.videoId)
    .filter((id): id is string => Boolean(id));
  if (ids.length === 0) return null;

  const durations = new Map<string, string>();
  try {
    const detailsUrl = new URL("https://www.googleapis.com/youtube/v3/videos");
    detailsUrl.searchParams.set("part", "contentDetails");
    detailsUrl.searchParams.set("id", ids.join(","));
    detailsUrl.searchParams.set("key", apiKey);
    const detailsRes = await fetch(detailsUrl, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
    });
    if (detailsRes.ok) {
      const detailsData = (await detailsRes.json()) as {
        items?: Array<{ id?: string; contentDetails?: { duration?: string } }>;
      };
      for (const item of detailsData.items ?? []) {
        if (item.id && item.contentDetails?.duration) {
          const formatted = formatIsoDuration(item.contentDetails.duration);
          if (formatted) durations.set(item.id, formatted);
        }
      }
    }
  } catch {
    // Duration is optional; continue with the video list.
  }

  return (searchData.items ?? [])
    .filter((item): item is { id: { videoId: string }; snippet: { title?: string; thumbnails?: { high?: { url?: string }; medium?: { url?: string } } } } =>
      Boolean(item.id?.videoId),
    )
    .slice(0, 4)
    .map((item, idx) => {
      const id = item.id.videoId;
      return {
        id,
        title: item.snippet?.title ?? "The Birthwave Clinic Video",
        url: `https://www.youtube.com/watch?v=${id}`,
        thumbnailUrl:
          item.snippet?.thumbnails?.high?.url ??
          item.snippet?.thumbnails?.medium?.url ??
          `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        duration: durations.get(id),
        enabled: true,
        order: idx + 1,
      };
    });
}

async function fetchYouTubeFromFeed(channelId: string): Promise<YouTubeVideoItem[] | null> {
  const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const res = await fetch(feedUrl, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    cache: "no-store",
  });
  if (!res.ok) return null;

  const xml = await res.text();
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? [];
  const items: YouTubeVideoItem[] = [];

  for (const [idx, entry] of entries.slice(0, 4).entries()) {
    const id = /<yt:videoId>([^<]+)<\/yt:videoId>/.exec(entry)?.[1]?.trim();
    const rawTitle = /<title>([\s\S]*?)<\/title>/.exec(entry)?.[1]?.trim();
    const thumb = /<media:thumbnail[^>]+url="([^"]+)"/.exec(entry)?.[1]?.trim();
    if (!id || !rawTitle) continue;
    items.push({
      id,
      title: decodeXmlEntities(rawTitle),
      url: `https://www.youtube.com/watch?v=${id}`,
      thumbnailUrl: thumb ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      enabled: true,
      order: idx + 1,
    });
  }

  return items.length > 0 ? items : null;
}

async function resolveYouTubeVideos(config: PatientEngagementConfig): Promise<YouTubeVideoItem[]> {
  const manual = config.youtubeVideos
    .filter((item) => item.enabled)
    .sort((a, b) => a.order - b.order)
    .slice(0, 3);

  if (process.env.YOUTUBE_FEED_DISABLED === "1") return manual;

  const now = Date.now();
  if (ytCache && ytCache.expiresAt > now) return ytCache.value;

  try {
    const apiKey = process.env.YOUTUBE_API_KEY?.trim();
    const channelId = process.env.YOUTUBE_CHANNEL_ID?.trim() || config.youtube.channelId;
    const live = apiKey
      ? await fetchYouTubeFromApi(channelId, apiKey)
      : await fetchYouTubeFromFeed(channelId);
      if (live && live.length > 0) {
      const topThree = live.slice(0, 3);
      ytCache = { value: topThree, expiresAt: now + CACHE_TTL_MS };
      return topThree;
    }
  } catch {
    // Non-blocking fallback to cached or configured videos.
  }

  return ytCache?.value ?? manual;
}

function normalizeReel(item: InstagramReelConfigItem): InstagramReelItem {
  return {
    id: item.id,
    title: item.title ?? "",
    url: item.url,
    thumbnailUrl: item.thumbnail,
    enabled: item.active,
    order: item.order,
  };
}

function resolveInstagramReels(config: PatientEngagementConfig): InstagramReelItem[] {
  const configured =
    config.instagramReels.length > 0
      ? config.instagramReels
      : instagramReelsConfig.map(normalizeReel);

  return configured
    .filter((item) => item.enabled && Boolean(item.url))
    .sort((a, b) => a.order - b.order)
    .slice(0, 6);
}

export async function getPublicEngagementData(): Promise<PublicEngagementData> {
  const config = loadEngagementConfig();
  const youtubeVideos = config.sections.youtube ? await resolveYouTubeVideos(config) : [];
  const instagramReels = config.sections.instagram ? resolveInstagramReels(config) : [];

  return {
    clinicLocation: config.clinicLocation,
    website: config.website,
    youtube: {
      channelName: config.youtube.channelName,
      channelUrl: config.youtube.channelUrl,
    },
    instagram: {
      handle: config.instagram.handle || instagramOfficialLinks.handle,
      profileUrl: config.instagram.profileUrl || instagramOfficialLinks.profileUrl,
      reelsUrl: config.instagram.reelsUrl || instagramOfficialLinks.reelsUrl,
    },
    sections: config.sections,
    youtubeVideos,
    instagramReels,
  };
}
