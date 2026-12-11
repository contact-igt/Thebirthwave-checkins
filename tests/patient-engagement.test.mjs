import assert from "node:assert/strict";
import test from "node:test";

test("patient engagement returns verified official URLs and safe fallback content", async () => {
  const prevDisabled = process.env.YOUTUBE_FEED_DISABLED;
  process.env.YOUTUBE_FEED_DISABLED = "1";
  try {
    const { getPublicEngagementData } = await import(new URL("../src/lib/engagement/social-feed.ts", import.meta.url).href);
    const data = await getPublicEngagementData();

    assert.equal(data.website.url, "https://thebirthwave.in/");
    assert.equal(data.website.bookingUrl, "https://thebirthwave.in/contact#contact-form");
    assert.equal(data.instagram.profileUrl, "https://www.instagram.com/thebirthwave");
    assert.equal(data.instagram.reelsUrl, "https://www.instagram.com/thebirthwave/reels/");
    assert.equal(data.youtube.channelUrl, "https://www.youtube.com/@thebirthwaveclinic");
    assert.equal(data.youtubeVideos.length, 3);
    assert.deepEqual(
      data.instagramReels.map((r) => r.id),
      ["Dgud8luMSOI", "Dgpb_VfyYc6", "DgkLu6VSSaV", "Df18kPlyAJP", "Dfj6NwOSFAG"],
    );
  } finally {
    if (prevDisabled === undefined) delete process.env.YOUTUBE_FEED_DISABLED;
    else process.env.YOUTUBE_FEED_DISABLED = prevDisabled;
  }
});

test("patient engagement honours ENGAGEMENT_CONFIG_JSON section toggles and card ordering", async () => {
  const prevDisabled = process.env.YOUTUBE_FEED_DISABLED;
  const prevJson = process.env.ENGAGEMENT_CONFIG_JSON;
  process.env.YOUTUBE_FEED_DISABLED = "1";
  process.env.ENGAGEMENT_CONFIG_JSON = JSON.stringify({
    sections: { youtube: false, instagram: true, social: true, website: true },
    instagramReels: [
      { id: "r2", title: "Second", url: "https://www.instagram.com/reel/r2/", enabled: true, order: 2 },
      { id: "r1", title: "First", url: "https://www.instagram.com/reel/r1/", enabled: true, order: 1 },
      { id: "r3", title: "Hidden", url: "https://www.instagram.com/reel/r3/", enabled: false, order: 0 },
    ],
  });

  try {
    const { getPublicEngagementData } = await import(new URL("../src/lib/engagement/social-feed.ts", import.meta.url).href);
    const data = await getPublicEngagementData();

    assert.equal(data.sections.youtube, false);
    assert.deepEqual(data.youtubeVideos, []);
    assert.deepEqual(
      data.instagramReels.map((r) => r.id),
      ["r1", "r2"],
    );
  } finally {
    if (prevDisabled === undefined) delete process.env.YOUTUBE_FEED_DISABLED;
    else process.env.YOUTUBE_FEED_DISABLED = prevDisabled;
    if (prevJson === undefined) delete process.env.ENGAGEMENT_CONFIG_JSON;
    else process.env.ENGAGEMENT_CONFIG_JSON = prevJson;
  }
});
