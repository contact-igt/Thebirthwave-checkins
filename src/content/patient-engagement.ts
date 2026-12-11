/**
 * Centralised configuration for the post-registration patient engagement experience.
 *
 * Official URLs were verified against https://thebirthwave.in/ and the clinic's
 * verified social profiles. Edit this file (or override via server-side
 * ENGAGEMENT_CONFIG_JSON) to reorder, enable/disable sections or cards, or
 * update destinations without touching UI components.
 */

export interface YouTubeVideoItem {
  id: string;
  title: string;
  url: string;
  thumbnailUrl: string;
  duration?: string;
  category?: string;
  enabled: boolean;
  order: number;
}

export interface InstagramReelItem {
  id: string;
  title: string;
  url: string;
  thumbnailUrl?: string;
  enabled: boolean;
  order: number;
}

export interface EngagementSectionsConfig {
  youtube: boolean;
  instagram: boolean;
  social: boolean;
  website: boolean;
}

export interface PatientEngagementConfig {
  clinicLocation: string;
  website: {
    url: string;
    displayHost: string;
    bookingUrl: string;
  };
  youtube: {
    channelName: string;
    channelUrl: string;
    channelId: string;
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

export const defaultPatientEngagementConfig: PatientEngagementConfig = {
  clinicLocation: "Nungambakkam, Chennai",
  website: {
    url: "https://thebirthwave.in/",
    displayHost: "thebirthwave.in",
    // Verified booking destination on https://thebirthwave.in/ navigation & action rail.
    bookingUrl: "https://thebirthwave.in/contact#contact-form",
  },
  youtube: {
    channelName: "The Birthwave Clinic",
    channelUrl: "https://www.youtube.com/@thebirthwaveclinic",
    channelId: "UCexEsQ9gZq3udCb6Du8O6uA",
  },
  instagram: {
    handle: "@thebirthwave",
    profileUrl: "https://www.instagram.com/thebirthwave",
    reelsUrl: "https://www.instagram.com/thebirthwave/reels/",
  },
  sections: {
    youtube: true,
    instagram: true,
    social: true,
    website: true,
  },
  // Verified recent educational videos from @thebirthwaveclinic used as a
  // resilient fallback when live feed fetching is unavailable or disabled.
  youtubeVideos: [
    {
      id: "82Ov38wTzlI",
      title: "Best Pregnancy Yoga Poses for Labour Preparation | Safe Prenatal Yoga for Every Trimester",
      url: "https://www.youtube.com/watch?v=82Ov38wTzlI",
      thumbnailUrl: "https://i1.ytimg.com/vi/82Ov38wTzlI/hqdefault.jpg",
      category: "Pregnancy & Labour",
      enabled: true,
      order: 1,
    },
    {
      id: "aIDWvRMu6G0",
      title: "5 Practical Ways to Support New Parents | Postpartum Mental Health Tips",
      url: "https://www.youtube.com/watch?v=aIDWvRMu6G0",
      thumbnailUrl: "https://i2.ytimg.com/vi/aIDWvRMu6G0/hqdefault.jpg",
      category: "Postpartum Care",
      enabled: true,
      order: 2,
    },
    {
      id: "AvfI3weALgg",
      title: "How to Prepare for IVF Treatment | Improve Egg & Sperm Health Before IVF",
      url: "https://www.youtube.com/watch?v=AvfI3weALgg",
      thumbnailUrl: "https://i2.ytimg.com/vi/AvfI3weALgg/hqdefault.jpg",
      category: "Fertility",
      enabled: true,
      order: 3,
    },
    {
      id: "Jl7r4gMAxiU",
      title: "Understanding Vaginismus | Dr. Adithi N (PT)",
      url: "https://www.youtube.com/watch?v=Jl7r4gMAxiU",
      thumbnailUrl: "https://i3.ytimg.com/vi/Jl7r4gMAxiU/hqdefault.jpg",
      category: "Women's Health",
      enabled: true,
      order: 4,
    },
  ],
  // Add verified Instagram Reel entries here or configure INSTAGRAM_ACCESS_TOKEN
  // on the server. When empty, the UI shows the official @thebirthwave profile CTA.
  instagramReels: [],
};
