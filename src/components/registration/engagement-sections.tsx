"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ExternalLink, Globe, Play, X } from "lucide-react";
import type { YouTubeVideoItem } from "@/content/patient-engagement";
import type { PublicEngagementData } from "@/lib/engagement/social-feed";
import { QrCode } from "./qr-code";
import s from "./thank-you.module.css";

function InstagramGlyph({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
    </svg>
  );
}

function YouTubeGlyph({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <rect x="2.5" y="5" width="19" height="14" rx="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M10 9.2L15.5 12L10 14.8V9.2Z" fill="currentColor" />
    </svg>
  );
}

function InstagramReelsGlyph({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 8.5H21" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8.5 3L10.5 8.5M14.5 3L16.5 8.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10.5 11.8L15 14.3L10.5 16.8V11.8Z" fill="currentColor" />
    </svg>
  );
}


export function EngagementSections({
  engagement,
  kiosk,
}: {
  engagement: PublicEngagementData;
  kiosk: boolean;
}) {
  const [activeVideo, setActiveVideo] = useState<YouTubeVideoItem | null>(null);
  const [brokenReels, setBrokenReels] = useState<Record<string, boolean>>({});
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const reelsTrackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activeVideo) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveVideo(null);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeVideo]);

  const scrollReels = (direction: -1 | 1) => {
    const el = reelsTrackRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.75, 240);
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  const hasAnySection =
    engagement.sections.youtube ||
    engagement.sections.instagram ||
    engagement.sections.social;

  return (
    <>
      {hasAnySection ? (
        <section className={s.introSection} aria-labelledby="intro-title">
          <div className={s.divider} aria-hidden="true" />
          <h2 id="intro-title" className={s.sectionTitle}>
            A little time <em className={s.accent}>for yourself.</em>
          </h2>
          <p className={s.sectionLead}>
            While you’re here, explore expert advice, meaningful conversations and helpful insights on pregnancy,
            childbirth, fertility and women’s wellness.
          </p>
        </section>
      ) : null}

      {engagement.sections.youtube ? (
        <section className={s.section} aria-labelledby="yt-title">
          <div className={s.sectionHeader}>
            <p className={s.sectionEyebrow}>FROM OUR YOUTUBE CHANNEL</p>
            <h2 id="yt-title" className={s.sectionTitle}>
              Watch, Learn &amp; <em className={s.accent}>Feel Empowered.</em>
            </h2>
            <p className={s.sectionLead}>
              Explore expert-led videos on pregnancy, childbirth, fertility and women’s health from The Birthwave.
            </p>
          </div>

          {engagement.youtubeVideos.length > 0 ? (
            <div className={s.videoTrack} role="region" aria-label="Latest YouTube videos">
              {engagement.youtubeVideos.map((video) => (
                <button
                  key={video.id}
                  type="button"
                  className={s.videoCard}
                  onClick={(event) => {
                    triggerRef.current = event.currentTarget;
                    setActiveVideo(video);
                  }}
                  aria-label={`Watch video: ${video.title}`}
                >
                  <div className={s.videoThumbWrap}>
                    <Image
                      src={video.thumbnailUrl}
                      alt={video.title}
                      fill
                      sizes="(min-width: 900px) 340px, 78vw"
                      className={s.videoThumb}
                      loading="lazy"
                    />
                    <span className={s.playOverlay} aria-hidden="true">
                      <Play size={20} fill="currentColor" strokeWidth={1.5} />
                    </span>
                    {video.duration ? <span className={s.durationBadge}>{video.duration}</span> : null}
                  </div>
                  <div className={s.videoBody}>
                    {video.category ? <span className={s.categoryTag}>{video.category}</span> : null}
                    <h3 className={s.videoTitle}>{video.title}</h3>
                  </div>
                </button>
              ))}
            </div>
          ) : null}

          <div className={s.ctaRow}>
            <a
              className={s.secondary}
              href={engagement.youtube.channelUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Explore More Videos
              <ExternalLink size={16} aria-hidden="true" />
            </a>
            <a
              className={s.primary}
              href={engagement.youtube.channelUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <YouTubeGlyph size={18} />
              Subscribe on YouTube
            </a>
          </div>
        </section>
      ) : null}

      {engagement.sections.instagram ? (
        <section className={s.section} aria-labelledby="ig-title">
          <div className={s.sectionHeaderRow}>
            <div className={s.sectionHeader}>
              <p className={s.sectionEyebrow}>LATEST FROM INSTAGRAM</p>
              <h2 id="ig-title" className={s.sectionTitle}>
                Little Moments. <em className={s.accent}>Meaningful Conversations.</em>
              </h2>
              <p className={s.sectionLead}>
                Discover quick health tips, expert insights, pregnancy guidance and updates from The Birthwave.
              </p>
            </div>
            {engagement.instagramReels.length > 0 ? (
              <div className={s.carouselArrows}>
                <button
                  type="button"
                  className={s.arrowBtn}
                  onClick={() => scrollReels(-1)}
                  aria-label="Previous Instagram Reels"
                >
                  <ChevronLeft size={20} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={s.arrowBtn}
                  onClick={() => scrollReels(1)}
                  aria-label="Next Instagram Reels"
                >
                  <ChevronRight size={20} aria-hidden="true" />
                </button>
              </div>
            ) : null}
          </div>

          {engagement.instagramReels.length > 0 ? (
            <div
              ref={reelsTrackRef}
              className={s.reelsTrack}
              role="region"
              aria-label="Instagram Reels carousel"
            >
              {engagement.instagramReels.map((reel) => {
                const showFallback = !reel.thumbnailUrl || brokenReels[reel.id];
                const accessibleLabel = reel.title
                  ? `Watch Instagram Reel: ${reel.title}`
                  : `Watch Instagram Reel from ${engagement.instagram.handle}`;
                return (
                  <a
                    key={reel.id}
                    href={reel.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    referrerPolicy="no-referrer"
                    className={s.reelCard}
                    aria-label={accessibleLabel}
                  >
                    <div className={s.reelMedia}>
                      {!showFallback ? (
                        <Image
                          src={reel.thumbnailUrl!}
                          alt={reel.title || `Instagram Reel from ${engagement.instagram.handle}`}
                          fill
                          sizes="(min-width: 1120px) 210px, (min-width: 640px) 31vw, 42vw"
                          className={s.reelThumb}
                          loading="lazy"
                          onError={() => setBrokenReels((prev) => ({ ...prev, [reel.id]: true }))}
                        />
                      ) : (
                        <div className={s.reelBackdrop} aria-hidden="true">
                          <span className={s.reelFallbackBrand}>
                            <InstagramGlyph size={22} />
                            <span>{engagement.instagram.handle}</span>
                          </span>
                        </div>
                      )}
                      <div className={s.reelScrim} aria-hidden="true" />
                      <span className={s.reelTopRightBadge} aria-hidden="true">
                        <InstagramReelsGlyph size={15} />
                      </span>
                      <span className={s.reelPlayBadge} aria-hidden="true">
                        <Play size={18} fill="currentColor" strokeWidth={1.5} />
                      </span>
                      {reel.title ? <p className={s.reelTitle}>{reel.title}</p> : null}
                    </div>
                  </a>
                );
              })}
            </div>
          ) : (
            <a
              href={engagement.instagram.reelsUrl}
              target="_blank"
              rel="noopener noreferrer"
              referrerPolicy="no-referrer"
              className={s.igFallbackCard}
            >
              <span className={s.igFallbackIcon} aria-hidden="true">
                <InstagramGlyph size={24} />
              </span>
              <div className={s.igFallbackCopy}>
                <p className={s.igFallbackHandle}>{engagement.instagram.handle}</p>
                <p className={s.igFallbackText}>
                  Explore our latest Reels, doctor-led Q&amp;As, and everyday women’s wellness guidance on Instagram.
                </p>
              </div>
              <span className={s.igFallbackAction}>
                Explore Our Latest Reels
                <ExternalLink size={16} aria-hidden="true" />
              </span>
            </a>
          )}

          <div className={s.ctaRow}>
            <a
              className={s.secondary}
              href={engagement.instagram.reelsUrl}
              target="_blank"
              rel="noopener noreferrer"
              referrerPolicy="no-referrer"
            >
              Explore Our Latest Reels
              <ExternalLink size={16} aria-hidden="true" />
            </a>
            <a
              className={s.primary}
              href={engagement.instagram.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              referrerPolicy="no-referrer"
            >
              <InstagramGlyph size={18} />
              Follow Us on Instagram
            </a>
          </div>
        </section>
      ) : null}

      {engagement.sections.social ? (
        <section className={s.section} aria-labelledby="social-title">
          <div className={s.socialPanel}>
            <div className={s.sectionHeader}>
              <h2 id="social-title" className={s.sectionTitle}>
                Let’s Stay <em className={s.accent}>Connected.</em>
              </h2>
              <p className={s.sectionLead}>
                Stay informed with expert guidance, women’s wellness tips and the latest updates from The Birthwave.
              </p>
            </div>

            <div className={s.socialGrid}>
              <a
                href={engagement.instagram.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
                className={s.socialCard}
              >
                <div className={s.socialCardHead}>
                  <span className={s.socialIconWrap} aria-hidden="true">
                    <InstagramGlyph size={20} />
                  </span>
                  <div className={s.socialCardBody}>
                    <h3 className={s.socialCardTitle}>Follow us on Instagram</h3>
                    <p className={s.socialCardSub}>{engagement.instagram.handle}</p>
                  </div>
                  <ExternalLink size={16} className={s.socialArrow} aria-hidden="true" />
                </div>
                {kiosk ? (
                  <div className={s.socialQrRow}>
                    <div className={s.socialQrBox}>
                      <QrCode
                        value={engagement.instagram.profileUrl}
                        label="QR code to follow The Birthwave on Instagram"
                      />
                    </div>
                    <span className={s.socialQrHint}>Scan to open {engagement.instagram.handle}</span>
                  </div>
                ) : null}
              </a>

              <a
                href={engagement.youtube.channelUrl}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
                className={s.socialCard}
              >
                <div className={s.socialCardHead}>
                  <span className={s.socialIconWrap} aria-hidden="true">
                    <YouTubeGlyph size={20} />
                  </span>
                  <div className={s.socialCardBody}>
                    <h3 className={s.socialCardTitle}>Subscribe on YouTube</h3>
                    <p className={s.socialCardSub}>@thebirthwaveclinic</p>
                  </div>
                  <ExternalLink size={16} className={s.socialArrow} aria-hidden="true" />
                </div>
                {kiosk ? (
                  <div className={s.socialQrRow}>
                    <div className={s.socialQrBox}>
                      <QrCode
                        value={engagement.youtube.channelUrl}
                        label="QR code to subscribe to The Birthwave Clinic on YouTube"
                      />
                    </div>
                    <span className={s.socialQrHint}>Scan to watch {engagement.youtube.channelName}</span>
                  </div>
                ) : null}
              </a>

              <a
                href={engagement.website.url}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
                className={s.socialCard}
              >
                <div className={s.socialCardHead}>
                  <span className={s.socialIconWrap} aria-hidden="true">
                    <Globe size={20} strokeWidth={1.8} />
                  </span>
                  <div className={s.socialCardBody}>
                    <h3 className={s.socialCardTitle}>Visit Our Website</h3>
                    <p className={s.socialCardSub}>Explore services &amp; book future appointments.</p>
                    <p className={s.socialCardUrl}>{engagement.website.displayHost}</p>
                  </div>
                  <ExternalLink size={16} className={s.socialArrow} aria-hidden="true" />
                </div>
                {kiosk ? (
                  <div className={s.socialQrRow}>
                    <div className={s.socialQrBox}>
                      <QrCode
                        value={engagement.website.url}
                        label="QR code to visit thebirthwave.in"
                      />
                    </div>
                    <span className={s.socialQrHint}>Scan to open {engagement.website.displayHost}</span>
                  </div>
                ) : null}
              </a>
            </div>
          </div>
        </section>
      ) : null}

      <footer className={s.footer}>
        <p className={s.footerClosing}>Thank you for trusting us with your care.</p>
        <p className={s.footerStatement}>Supporting women through every stage of life.</p>
        <p className={s.footerMeta}>
          <span>THE BIRTHWAVE</span>
          <span aria-hidden="true">·</span>
          <span>{engagement.clinicLocation}</span>
          <span aria-hidden="true">·</span>
          <a href={engagement.website.url} target="_blank" rel="noopener noreferrer">
            {engagement.website.displayHost}
          </a>
        </p>
        <div className={s.footerIcons}>
          <a
            href={engagement.instagram.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="The Birthwave on Instagram"
            title="Instagram"
          >
            <InstagramGlyph size={18} />
          </a>
          <a
            href={engagement.youtube.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="The Birthwave Clinic on YouTube"
            title="YouTube"
          >
            <YouTubeGlyph size={18} />
          </a>
          <a
            href={engagement.website.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="The Birthwave official website"
            title="thebirthwave.in"
          >
            <Globe size={18} strokeWidth={1.8} />
          </a>
        </div>
      </footer>

      {activeVideo ? (
        <div
          className={s.modalBackdrop}
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setActiveVideo(null);
              triggerRef.current?.focus();
            }
          }}
        >
          <div className={s.modalDialog}>
            <div className={s.modalHeader}>
              <h3 id="video-modal-title" className={s.modalTitle}>
                {activeVideo.title}
              </h3>
              <button
                ref={closeBtnRef}
                type="button"
                className={s.modalClose}
                onClick={() => {
                  setActiveVideo(null);
                  triggerRef.current?.focus();
                }}
                aria-label="Close video player"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className={s.modalPlayer}>
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(activeVideo.id)}?autoplay=1&rel=0`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className={s.modalFooter}>
              <a
                href={activeVideo.url}
                target="_blank"
                rel="noopener noreferrer"
                className={s.secondary}
              >
                Watch on YouTube
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
