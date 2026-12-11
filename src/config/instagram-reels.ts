/**
 * Centralised manual configuration for the Instagram Reels carousel on /thank-you.
 *
 * Official account: @thebirthwave
 * Profile URL:      https://www.instagram.com/thebirthwave
 * Reels URL:        https://www.instagram.com/thebirthwave/reels/
 *
 * How to add or update Reels:
 * 1. Save 9:16 portrait WebP cover images in: public/images/reels/
 * 2. Add, edit, reorder, or toggle items in `instagramReelsConfig` below.
 *    Set `active: false` to hide a Reel without removing its entry.
 */

export interface InstagramReelConfigItem {
  /** Unique identifier for this Reel. */
  id: string;
  /** Full public Instagram Reel URL (e.g. https://www.instagram.com/reel/.../). */
  url: string;
  /** Optional local thumbnail path under public/ (e.g. /images/reels/reel-1.webp). */
  thumbnail?: string;
  /** Optional short title shown at the bottom of the card. */
  title?: string;
  /** Optional description for accessibility / reference. */
  description?: string;
  /** Ascending display order (1, 2, 3, ...). */
  order: number;
  /** Whether this Reel is currently displayed. */
  active: boolean;
}

export const instagramOfficialLinks = {
  handle: "@thebirthwave",
  profileUrl: "https://www.instagram.com/thebirthwave",
  reelsUrl: "https://www.instagram.com/thebirthwave/reels/",
} as const;

export const instagramReelsConfig: InstagramReelConfigItem[] = [
  {
    id: "Dgud8luMSOI",
    url: "https://www.instagram.com/reel/Dgud8luMSOI/",
    thumbnail: "/images/reels/Dgud8luMSOI.jpg",
    title: "Pregnancy After 3 Months? Don’t Miss This Scan!",
    order: 1,
    active: true,
  },
  {
    id: "Dgpb_VfyYc6",
    url: "https://www.instagram.com/reel/Dgpb_VfyYc6/",
    thumbnail: "/images/reels/DgkLu6VSSaV.jpg",
    title: "Carrying Your Baby? Avoid Back Pain!",
    order: 2,
    active: true,
  },
  {
    id: "DgkLu6VSSaV",
    url: "https://www.instagram.com/reel/DgkLu6VSSaV/",
    thumbnail: "/images/reels/Dgpb_VfyYc6.jpg",
    title: "Vaginismus Surgery? Is It Necessary?",
    order: 3,
    active: true,
  },
  {
    id: "Df18kPlyAJP",
    url: "https://www.instagram.com/reel/Df18kPlyAJP/",
    thumbnail: "/images/reels/Df18kPlyAJP.jpg",
    title: "Your Jaw & Pelvic Floor: Are They Connected?",
    order: 4,
    active: true,
  },
  {
    id: "Dfj6NwOSFAG",
    url: "https://www.instagram.com/reel/Dfj6NwOSFAG/",
    thumbnail: "/images/reels/Dfj6NwOSFAG.jpg",
    title: "Postpartum: Healing Takes Time",
    order: 5,
    active: true,
  },
];
