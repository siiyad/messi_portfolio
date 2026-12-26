import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Maximize2,
  Pause,
  Play,
  VolumeX,
} from 'lucide-react';
import { getChapter } from '../data/chapters';
import { getImage, getImages } from '../data/media/images';
import { getVideosByChapter } from '../data/media/videos';
import { ImageLightbox } from './ImageLightbox';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';
import {
  JERSEY_EXHIBITS,
  SPATIAL_GALLERY_IDS,
  TIMELINE_STOPS,
  TROPHY_EXHIBITS,
} from '../universe/exhibitionData';
import type { TrophyCategory } from '../universe/types';
import { useUniverse } from '../universe/UniverseContext';
import { STORY_STAGES, WORLD_CONFIGS, WORLD_ORDER } from '../universe/worldConfig';

gsap.registerPlugin(ScrollTrigger);

function formatSec(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '0:00';
  const s = Math.floor(value);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

interface ExperienceStoryProps {
  videoElRef: React.MutableRefObject<HTMLVideoElement | null>;
  activeVideoIdx: number;
  setActiveVideoIdx: (idx: number) => void;
  lightboxIndex: number | null;
  setLightboxIndex: (idx: number | null) => void;
}

/**
 * 11-Stage Scroll Storytelling Layer synced to the SINGLE sticky 3D Canvas via GSAP ScrollTrigger.
 * - Leaves 65–75% of the live 3D arena open and clickable (`pointer-events: none` wrapper).
 * - Continuously scrubs the 3D Timeline camera across 1987–2026 inside `#story-timeline`.
 * - Coordinates every interactive exhibit (football, trophies, kits, video wall, gallery, portals).
 * - Preserves full accessible DOM content and keyboard navigation throughout.
 */
export function ExperienceStory({
  videoElRef,
  activeVideoIdx,
  setActiveVideoIdx,
  lightboxIndex,
  setLightboxIndex,
}: ExperienceStoryProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  const {
    chapter,
    stage,
    setStage,
    setFocusOverride,
    kickBall,
    selectedJerseyId,
    setSelectedJerseyId,
    jerseyFlipped,
    setJerseyFlipped,
    selectedTrophyId,
    setSelectedTrophyId,
    trophyCategory,
    setTrophyCategory,
    timelineIndex,
    setTimelineIndex,
    timelineScrollProgressRef,
    selectedGalleryId,
    setSelectedGalleryId,
    jumpToStage,
  } = useUniverse();

  const ch = getChapter(chapter);
  const cfg = WORLD_CONFIGS[chapter];
  const heroImg = getImage(cfg.heroImageId);
  const momentImg = getImage(ch.moment.imageId);
  const galleryImages = useMemo(() => getImages(SPATIAL_GALLERY_IDS[chapter]), [chapter]);
  const videos = useMemo(() => getVideosByChapter(chapter), [chapter]);
  const activeVideo = videos[activeVideoIdx] ?? null;

  // Video UI state synchronized with the single shared HTMLVideoElement in ExperienceShell
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoTime, setVideoTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [videoError, setVideoError] = useState(false);

  // Clear direct-click focus override whenever visitor starts scrolling again
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - lastY) > 60) {
        setFocusOverride(null);
        lastY = window.scrollY;
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [setFocusOverride]);

  // Reset video playback cleanly on chapter change
  useEffect(() => {
    setActiveVideoIdx(0);
    setVideoPlaying(false);
    setVideoTime(0);
    setVideoError(false);
  }, [chapter, setActiveVideoIdx]);

  // Bind listeners to shared video element when in cinema stage
  useEffect(() => {
    const el = videoElRef.current;
    if (!el || !activeVideo || stage !== 'cinema') return;

    setVideoError(false);
    setVideoDuration(activeVideo.duration);
    setVideoTime(0);

    const onPlay = () => setVideoPlaying(true);
    const onPause = () => setVideoPlaying(false);
    const onTime = () => setVideoTime(el.currentTime);
    const onMeta = () => {
      if (Number.isFinite(el.duration) && el.duration > 0) setVideoDuration(el.duration);
    };
    const onErr = () => setVideoError(true);

    el.addEventListener('play', onPlay);
    el.addEventListener('pause', onPause);
    el.addEventListener('timeupdate', onTime);
    el.addEventListener('loadedmetadata', onMeta);
    el.addEventListener('error', onErr);
    el.load();

    return () => {
      el.removeEventListener('play', onPlay);
      el.removeEventListener('pause', onPause);
      el.removeEventListener('timeupdate', onTime);
      el.removeEventListener('loadedmetadata', onMeta);
      el.removeEventListener('error', onErr);
      el.pause();
      setVideoPlaying(false);
    };
  }, [activeVideo, stage, videoElRef]);

  // ScrollTrigger maps DOM stage position directly to the SINGLE 3D Scene Controller
  useLayoutEffect(() => {
    const root = trackRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      STORY_STAGES.forEach((meta) => {
        const sectionEl = root.querySelector<HTMLElement>(`#story-${meta.id}`);
        if (!sectionEl) return;

        ScrollTrigger.create({
          trigger: sectionEl,
          start: 'top 52%',
          end: 'bottom 48%',
          onEnter: () => setStage(meta.id),
          onEnterBack: () => setStage(meta.id),
        });
      });

      // Continuous scroll-scrubbed camera flight through the 10 Timeline Arches!
      const timelineEl = root.querySelector<HTMLElement>('#story-timeline');
      if (timelineEl) {
        ScrollTrigger.create({
          trigger: timelineEl,
          start: 'top 42%',
          end: 'bottom 58%',
          scrub: true,
          onUpdate: (self) => {
            timelineScrollProgressRef.current = self.progress;
            const nextIdx = Math.min(
              TIMELINE_STOPS.length - 1,
              Math.max(0, Math.round(self.progress * (TIMELINE_STOPS.length - 1)))
            );
            setTimelineIndex(nextIdx);
          },
        });
      }
    }, root);

    return () => ctx.revert();
  }, [chapter, setStage, setTimelineIndex, timelineScrollProgressRef]);

  const toggleVideoPlay = async () => {
    const el = videoElRef.current;
    if (!el || !activeVideo) return;
    if (el.paused) {
      try {
        await el.play();
      } catch {
        setVideoError(true);
      }
    } else {
      el.pause();
    }
  };

  const handleFullscreenVideo = async () => {
    const el = videoElRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
    } else {
      await el.requestFullscreen?.().catch(() => undefined);
    }
  };

  const focusTrophy = useCallback(
    (trophyId: string) => {
      const t = TROPHY_EXHIBITS.find((item) => item.id === trophyId);
      if (!t) return;
      setSelectedTrophyId(t.id);
      const x = Math.sin(t.angle) * (t.radius + 1.6);
      const z = -Math.cos(t.angle) * t.radius + 1.8;
      setFocusOverride({
        position: [x * 0.58, 3.0, z + 4.8],
        target: [x, 2.6, z],
        fov: 38,
      });
    },
    [setFocusOverride, setSelectedTrophyId]
  );

  const focusJersey = useCallback(
    (jerseyId: string) => {
      const idx = JERSEY_EXHIBITS.findIndex((j) => j.id === jerseyId);
      if (idx < 0) return;
      const positions: Array<[number, number, number]> = [
        [-5.8, 0, -1.2],
        [-1.95, 0, -2.1],
        [1.95, 0, -2.1],
        [5.8, 0, -1.2],
      ];
      const pos = positions[idx];
      setSelectedJerseyId(jerseyId);
      setJerseyFlipped(false);
      setFocusOverride({
        position: [pos[0], 2.85, pos[2] + 6.4],
        target: [pos[0], 2.75, pos[2]],
        fov: 38,
      });
    },
    [setFocusOverride, setJerseyFlipped, setSelectedJerseyId]
  );

  const activeTrophy =
    TROPHY_EXHIBITS.find((t) => t.id === selectedTrophyId) ?? TROPHY_EXHIBITS[0];
  const filteredTrophies =
    trophyCategory === 'all'
      ? TROPHY_EXHIBITS
      : TROPHY_EXHIBITS.filter((t) => t.category === trophyCategory);
  const activeJersey =
    JERSEY_EXHIBITS.find((j) => j.id === selectedJerseyId) ??
    JERSEY_EXHIBITS.find((j) => j.chapter === chapter) ??
    JERSEY_EXHIBITS[0];
  const activeStop = TIMELINE_STOPS[timelineIndex] ?? TIMELINE_STOPS[0];
  const activeGalleryImg =
    galleryImages.find((g) => g.id === selectedGalleryId) ?? galleryImages[0] ?? null;

  const nextClubId =
    WORLD_ORDER[(WORLD_ORDER.indexOf(chapter) + 1) % WORLD_ORDER.length];
  const nextClub = WORLD_CONFIGS[nextClubId];

  return (
    <div
      ref={trackRef}
      className="story-track"
      data-chapter={chapter}
      style={
        {
          '--u-primary': cfg.palette.primary,
          '--u-accent': cfg.palette.accent,
          '--u-surface': cfg.palette.uiSurface,
          '--u-text': cfg.palette.uiText,
          '--u-muted': cfg.palette.uiMuted,
        } as React.CSSProperties
      }
    >
      {/* Right-edge Story Progress Rail for instant jumping across the 11 stages */}
      <nav className="story-rail" aria-label="Story stages">
        {STORY_STAGES.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`story-rail-dot${stage === s.id ? ' is-active' : ''}`}
            aria-label={`Stage ${s.index}: ${s.label}`}
            aria-current={stage === s.id ? 'step' : undefined}
            title={`${s.index} · ${s.label}`}
            onClick={() => jumpToStage(s.id)}
          >
            <span className="story-rail-num">{s.index}</span>
            <span className="story-rail-label">{s.shortLabel}</span>
          </button>
        ))}
      </nav>

      {/* 01 — Enter the Stadium */}
      <section id="story-entrance" className="story-section story-section--hero" aria-labelledby="universe-hero-title">
        <div className="story-hero-panel">
          <p className="universe-kicker">
            Chapter {ch.index} · {ch.name} · #{cfg.jerseyNumber}
          </p>
          <h1 id="universe-hero-title" className="universe-title">
            {ch.hero.headline}
          </h1>
          <p className="universe-dek">{ch.hero.dek}</p>
          <p className="universe-meta">
            {ch.hero.meta} · {cfg.stadiumName}
          </p>
          <div className="universe-hero-actions">
            <button type="button" className="universe-cta" onClick={() => jumpToStage('reveal')}>
              Begin the Journey
            </button>
            <button type="button" className="universe-cta universe-cta--ghost" onClick={() => jumpToStage('portals')}>
              4 Worlds
            </button>
          </div>
          {!reducedMotion && (
            <p className="universe-intro-hint">Scroll to move the camera through the stadium</p>
          )}
        </div>
      </section>

      {/* 02 — Reveal Lionel Messi */}
      <section id="story-reveal" className="story-section story-section--left" aria-labelledby="reveal-title">
        <article className="story-panel">
          <p className="story-step">02 · {cfg.city}</p>
          <h2 id="reveal-title" className="story-heading">
            {ch.name} #{cfg.jerseyNumber}
          </h2>
          <p className="story-copy">{ch.intro.body[0]}</p>
          {heroImg && (
            <p className="universe-disclaimer">
              Hero monolith photograph: {heroImg.credit.author} ({heroImg.credit.license}).
            </p>
          )}
        </article>
      </section>

      {/* 03 — The Iconic Moment */}
      <section id="story-moment" className="story-section story-section--left" aria-labelledby="moment-title">
        <article className="story-panel story-panel--media">
          <p className="story-step">03 · {ch.moment.year}</p>
          <h2 id="moment-title" className="story-heading">
            {ch.moment.title}
          </h2>
          {momentImg && (
            <figure className="story-thumb">
              <img
                src={momentImg.src}
                width={momentImg.width}
                height={momentImg.height}
                alt={momentImg.alt}
                loading="lazy"
                style={{ objectPosition: ch.moment.position ?? 'center 20%' }}
              />
              <figcaption>{ch.moment.caption}</figcaption>
            </figure>
          )}
          <p className="story-copy">{ch.moment.body[0]}</p>
        </article>
      </section>

      {/* 04 — Career & Verified Records */}
      <section id="story-career" className="story-section story-section--wide-bottom" aria-labelledby="career-title">
        <article className="story-panel story-panel--wide">
          <div className="story-panel-head">
            <div>
              <p className="story-step">04 · Verified Record</p>
              <h2 id="career-title" className="story-heading">
                {ch.stats.title}
              </h2>
            </div>
            <p className="universe-disclaimer">{ch.stats.note}</p>
          </div>
          <div className="story-stats-grid">
            {ch.stats.items.map((stat) => (
              <div key={stat.label} className="story-stat-cell">
                <strong className="story-stat-val">
                  {stat.value.toLocaleString()}
                  {stat.suffix ? <sup>{stat.suffix}</sup> : null}
                </strong>
                <span className="story-stat-lbl">{stat.label}</span>
                <span className="story-stat-note">{stat.note}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      {/* 05 — The Football Interaction */}
      <section id="story-ball" className="story-section story-section--left" aria-labelledby="ball-title">
        <article className="story-panel">
          <p className="story-step">05 · Match Object</p>
          <h2 id="ball-title" className="story-heading">
            32-Panel Match Sphere
          </h2>
          <p className="story-copy">
            Truncated-icosahedron Voronoi seam map (12 pentagons, 20 hexagons) with leather bump,
            roughness and clearcoat sheen. Drag directly on the ball to spin it in 3D space.
          </p>
          <div className="universe-plaque-actions">
            <button type="button" className="universe-cta" onClick={kickBall}>
              Kick &amp; Spin
            </button>
          </div>
        </article>
      </section>

      {/* 06 — The 3D Trophy Museum */}
      <section id="story-trophies" className="story-section story-section--dock" aria-labelledby="trophy-title">
        <article className="story-panel story-panel--dock">
          <div className="story-dock-info">
            <p className="story-step">
              06 · {activeTrophy.category.toUpperCase()} · {activeTrophy.countLabel}
            </p>
            <h2 id="trophy-title" className="story-heading story-heading--sm">
              {activeTrophy.name}
            </h2>
            <p className="story-copy story-copy--sm">
              <strong>{activeTrophy.years}</strong> — {activeTrophy.summary}
            </p>
            <p className="universe-disclaimer">
              Stylized procedural metallic sculptures — not official FIFA/UEFA/CONMEBOL/MLS CAD scans.
            </p>
          </div>
          <div className="story-dock-controls">
            <div className="universe-portal-links" role="group" aria-label="Filter trophy categories">
              {(['all', 'international', 'club', 'individual'] as Array<TrophyCategory | 'all'>).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`universe-chip${trophyCategory === cat ? ' is-active' : ''}`}
                  onClick={() => setTrophyCategory(cat)}
                >
                  {cat === 'all' ? 'All 9' : cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
            <div className="universe-portal-links">
              {filteredTrophies.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`universe-chip${selectedTrophyId === t.id ? ' is-active' : ''}`}
                  onClick={() => focusTrophy(t.id)}
                >
                  {t.name} {t.countLabel}
                </button>
              ))}
            </div>
          </div>
        </article>
      </section>

      {/* 07 — The Kit Vault / Jersey Exhibition */}
      <section id="story-jerseys" className="story-section story-section--dock" aria-labelledby="jersey-title">
        <article className="story-panel story-panel--dock">
          <div className="story-dock-info">
            <p className="story-step">07 · Kit Vault · #{activeJersey.number}</p>
            <h2 id="jersey-title" className="story-heading story-heading--sm">
              {activeJersey.club}
            </h2>
            <p className="story-copy story-copy--sm">
              {jerseyFlipped ? activeJersey.secondaryCaption : activeJersey.primaryCaption}
            </p>
            <p className="universe-disclaimer">{activeJersey.presentationNote}</p>
          </div>
          <div className="story-dock-controls">
            <div className="universe-plaque-actions">
              <button type="button" className="universe-cta" onClick={() => setJerseyFlipped((f) => !f)}>
                {jerseyFlipped ? 'Show Front' : 'Flip to Back'}
              </button>
              <button
                type="button"
                className="universe-cta universe-cta--ghost"
                onClick={() => setFocusOverride(null)}
              >
                View All 4
              </button>
            </div>
            <div className="universe-portal-links">
              {JERSEY_EXHIBITS.map((j) => (
                <button
                  key={j.id}
                  type="button"
                  className={`universe-chip${selectedJerseyId === j.id ? ' is-active' : ''}`}
                  onClick={() => focusJersey(j.id)}
                >
                  {WORLD_CONFIGS[j.chapter].code} #{j.number}
                </button>
              ))}
            </div>
          </div>
        </article>
      </section>

      {/* 08 — The Cinematic Video Theatre */}
      <section id="story-cinema" className="story-section story-section--bottom-left" aria-labelledby="cinema-title">
        <article className="story-panel">
          <p className="story-step">
            08 · {activeVideo ? 'Stadium Jumbotron · Silent Archive' : 'Photographic Exhibition'}
          </p>
          <h2 id="cinema-title" className="story-heading">
            {activeVideo ? activeVideo.title : `${cfg.label} Photo Stage`}
          </h2>
          <p className="story-copy">
            {activeVideo
              ? videoError
                ? 'Unable to decode this clip in the current browser.'
                : activeVideo.description
              : `No verified ${cfg.label} match footage is cleared in this archive. The jumbotron presents authentic club photography instead — never fabricated video.`}
          </p>
          {activeVideo && !videoError && (
            <div className="universe-video-controls">
              <button
                type="button"
                className="universe-cta"
                onClick={toggleVideoPlay}
                aria-label={videoPlaying ? 'Pause video' : 'Play video'}
              >
                {videoPlaying ? <Pause size={15} /> : <Play size={15} />}
                <span>{videoPlaying ? 'Pause' : 'Play'}</span>
              </button>
              <input
                type="range"
                min={0}
                max={videoDuration || 0}
                step={0.1}
                value={Math.min(videoTime, videoDuration || 0)}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (videoElRef.current) videoElRef.current.currentTime = val;
                  setVideoTime(val);
                }}
                aria-label="Seek archive video"
              />
              <span className="universe-counter">
                {formatSec(videoTime)} / {formatSec(videoDuration)}
              </span>
              <span className="universe-silent-tag" title="Silent archive clip">
                <VolumeX size={13} aria-hidden="true" />
              </span>
              <button
                type="button"
                className="universe-util-btn"
                onClick={handleFullscreenVideo}
                aria-label="Fullscreen video"
              >
                <Maximize2 size={14} />
              </button>
            </div>
          )}
          {videos.length > 1 && (
            <div className="universe-portal-links">
              {videos.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  className={`universe-chip${idx === activeVideoIdx ? ' is-active' : ''}`}
                  onClick={() => setActiveVideoIdx(idx)}
                >
                  {v.title}
                </button>
              ))}
            </div>
          )}
        </article>
      </section>

      {/* 09 — The Spatial Photography Museum */}
      <section id="story-gallery" className="story-section story-section--dock" aria-labelledby="gallery-title">
        <article className="story-panel story-panel--dock">
          <div className="story-dock-info">
            <p className="story-step">
              09 · Spatial Wall · {galleryImages.length} Frames
            </p>
            <h2 id="gallery-title" className="story-heading story-heading--sm">
              {activeGalleryImg ? activeGalleryImg.caption : `${cfg.label} Archive`}
            </h2>
            <p className="story-copy story-copy--sm">
              {activeGalleryImg
                ? `${activeGalleryImg.credit.author} · ${activeGalleryImg.credit.license}. Click any curved frame in 3D or thumbnail.`
                : 'Curved exhibition wall preserving every photograph’s intrinsic aspect ratio.'}
            </p>
          </div>
          <div className="story-dock-controls story-dock-controls--row">
            <div className="story-gallery-thumbs story-gallery-thumbs--inline">
              {galleryImages.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  className={`story-thumb-btn${selectedGalleryId === img.id ? ' is-active' : ''}`}
                  onClick={() => {
                    setSelectedGalleryId(img.id);
                    setLightboxIndex(idx);
                  }}
                  aria-label={`Open ${img.caption}`}
                >
                  <img src={img.src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
            {activeGalleryImg && (
              <button
                type="button"
                className="universe-cta"
                onClick={() =>
                  setLightboxIndex(
                    Math.max(
                      0,
                      galleryImages.findIndex((g) => g.id === activeGalleryImg.id)
                    )
                  )
                }
              >
                <Expand size={14} /> Lightbox
              </button>
            )}
          </div>
        </article>
      </section>

      {/* 10 — The 3D Career Timeline (tall scroll runway drives camera down all 10 arches!) */}
      <section id="story-timeline" className="story-section story-section--timeline" aria-labelledby="timeline-title">
        <div className="story-timeline-sticky">
          <article className="story-panel">
            <p className="story-step">
              10 · {activeStop.year} · {activeStop.location}
            </p>
            <h2 id="timeline-title" className="story-heading">
              {activeStop.title}
            </h2>
            <p className="story-copy">{activeStop.summary}</p>
            {activeStop.statHighlight && (
              <p className="story-timeline-stat">{activeStop.statHighlight}</p>
            )}
            <div className="universe-plaque-actions">
              <button
                type="button"
                className="universe-cta universe-cta--ghost"
                disabled={timelineIndex <= 0}
                onClick={() => {
                  const next = Math.max(0, timelineIndex - 1);
                  setTimelineIndex(next);
                  setFocusOverride(null);
                }}
                aria-label="Previous timeline moment"
              >
                <ChevronLeft size={15} /> Prev
              </button>
              <span className="universe-counter">
                {timelineIndex + 1} / {TIMELINE_STOPS.length}
              </span>
              <button
                type="button"
                className="universe-cta"
                disabled={timelineIndex >= TIMELINE_STOPS.length - 1}
                onClick={() => {
                  const next = Math.min(TIMELINE_STOPS.length - 1, timelineIndex + 1);
                  setTimelineIndex(next);
                  setFocusOverride(null);
                }}
                aria-label="Next timeline moment"
              >
                Next <ChevronRight size={15} />
              </button>
            </div>
            <p className="universe-disclaimer">
              Keep scrolling to travel chronologically from 1987 to 2026.
            </p>
          </article>
        </div>

        {/* Screen-reader & keyboard accessible full HTML timeline record */}
        <ol className="sr-only">
          {TIMELINE_STOPS.map((s) => (
            <li key={s.id}>
              {s.year} — {s.title} ({s.location}): {s.summary}
            </li>
          ))}
        </ol>
      </section>

      {/* 11 — The Next Chapter Portals */}
      <section id="story-portals" className="story-section story-section--bottom-center" aria-labelledby="portals-title">
        <article className="story-panel story-panel--center">
          <p className="story-step">11 · Chapter Gateways</p>
          <h2 id="portals-title" className="story-heading">
            Choose Your Next World
          </h2>
          <p className="story-copy">
            Click any glowing 3D portal above or choose a chapter below. The same persistent WebGL
            engine transforms into the next stadium without reloading.
          </p>
          <div className="universe-portal-links universe-portal-links--center">
            {WORLD_ORDER.map((id) => {
              const wc = WORLD_CONFIGS[id];
              return (
                <Link
                  key={id}
                  to={wc.route}
                  className={`universe-cta${id === nextClubId ? '' : ' universe-cta--ghost'}`}
                >
                  {wc.code} · {wc.label}
                </Link>
              );
            })}
          </div>
          <p className="universe-disclaimer">
            Next chapter in sequence: {nextClub.label} ({nextClub.stadiumName})
          </p>
        </article>
      </section>

      <ImageLightbox
        images={galleryImages}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
