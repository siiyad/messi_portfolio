import {
  Component,
  type ErrorInfo,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas } from '@react-three/fiber';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  VolumeX,
} from 'lucide-react';
import { getChapter } from '../data/chapters';
import { getImages, type ChapterId, type ImageAsset } from '../data/media/images';
import { getVideosByChapter } from '../data/media/videos';
import { ImageLightbox } from '../components/ImageLightbox';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';
import type { CameraFocusOverride } from './CameraController';
import {
  JERSEY_EXHIBITS,
  SPATIAL_GALLERY_IDS,
  TIMELINE_STOPS,
  TROPHY_EXHIBITS,
} from './exhibitionData';
import type {
  JerseyExhibit,
  QualityPreference,
  StationId,
  TimelineStop,
  TrophyExhibit,
} from './types';
import { UniverseFallback } from './UniverseFallback';
import { UniverseScene } from './UniverseScene';
import { detectDeviceProfile } from './webglProfile';
import { STATION_ORDER, STATIONS, WORLD_CONFIGS, WORLD_ORDER } from './worldConfig';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; onError: (msg: string) => void },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'WebGL render error' };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    this.props.onError(error.message || 'WebGL render error');
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function formatSec(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '0:00';
  const s = Math.floor(value);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

interface UniverseStageProps {
  chapter: ChapterId;
}

/**
 * Single persistent WebGL stage across Argentina, Barcelona, PSG & Inter Miami.
 * - Exactly ONE WebGLRenderer / Canvas context for the entire application.
 * - Pauses rendering (`frameloop="never"`) when scrolled off-screen or tab hidden.
 * - Smoothly switches club worlds and 8 exhibition stations without recreating context.
 * - Always provides accessible HTML controls and full 2D fallback on WebGL failure.
 */
export function UniverseStage({ chapter }: UniverseStageProps) {
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();
  const stageRef = useRef<HTMLElement>(null);

  const [qualityPref, setQualityPref] = useState<QualityPreference>('auto');
  const [canvasKey, setCanvasKey] = useState(0);
  const [contextLost, setContextLost] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const stageMountedRef = useRef(true);
  const intentionalUnmountRef = useRef(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    stageMountedRef.current = true;
    return () => {
      stageMountedRef.current = false;
    };
  }, []);

  const [station, setStation] = useState<StationId>('stadium');
  const [introToken, setIntroToken] = useState(1);
  const [introDone, setIntroDone] = useState(false);
  const [focusOverride, setFocusOverride] = useState<CameraFocusOverride | null>(null);
  const [kickNonce, setKickNonce] = useState(0);

  // Exhibition selection states
  const [selectedJerseyId, setSelectedJerseyId] = useState<string | null>(null);
  const [jerseyFlipped, setJerseyFlipped] = useState(false);
  const [selectedTrophyId, setSelectedTrophyId] = useState<string | null>(null);
  const [timelineIndex, setTimelineIndex] = useState(0);
  const [selectedGalleryId, setSelectedGalleryId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Cinema video player state (shared HTMLVideoElement drives 3D VideoTexture)
  const videos = useMemo(() => getVideosByChapter(chapter), [chapter]);
  const [videoIdx, setVideoIdx] = useState(0);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const [videoEl, setVideoEl] = useState<HTMLVideoElement | null>(null);
  const attachVideoRef = useCallback((node: HTMLVideoElement | null) => {
    videoElRef.current = node;
    setVideoEl(node);
  }, []);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoTime, setVideoTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [videoError, setVideoError] = useState(false);

  const activeVideo = videos[videoIdx] ?? null;
  const galleryImages = useMemo(() => getImages(SPATIAL_GALLERY_IDS[chapter]), [chapter]);

  const manualFallback = qualityPref === 'fallback';
  const profile = useMemo(
    () => detectDeviceProfile(manualFallback ? 'auto' : qualityPref),
    [manualFallback, qualityPref]
  );
  const config = WORLD_CONFIGS[chapter];
  const chapterData = getChapter(chapter);

  // Reset per-chapter sub-selections smoothly on route change
  useEffect(() => {
    setFocusOverride(null);
    setSelectedTrophyId(null);
    setSelectedGalleryId(null);
    setLightboxIndex(null);
    setVideoIdx(0);
    setVideoError(false);
    setJerseyFlipped(false);
    setSelectedJerseyId(
      JERSEY_EXHIBITS.find((j) => j.chapter === chapter)?.id ?? JERSEY_EXHIBITS[0].id
    );
    videoElRef.current?.pause();
    setVideoPlaying(false);
  }, [chapter]);

  // Pause video when leaving cinema station or scrolling off-screen
  useEffect(() => {
    if (station !== 'cinema' || !inView || !tabVisible) {
      videoElRef.current?.pause();
      setVideoPlaying(false);
    }
  }, [station, inView, tabVisible]);

  // Attach listeners to shared HTML video element
  useEffect(() => {
    const el = videoElRef.current;
    if (!el || !activeVideo) return;

    setVideoError(false);
    setVideoDuration(activeVideo.duration);
    setVideoTime(0);
    setVideoPlaying(false);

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
    };
  }, [activeVideo]);

  // Observe visibility to pause WebGL loop when scrolled past hero stage
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.04 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Keyboard shortcuts 1–8 for instant accessible station switching
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= STATION_ORDER.length) {
        const nextStation = STATION_ORDER[num - 1];
        setFocusOverride(null);
        setStation(nextStation);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const selectStation = useCallback((next: StationId) => {
    setFocusOverride(null);
    setStation(next);
  }, []);

  const replayIntro = useCallback(() => {
    setFocusOverride(null);
    setStation('stadium');
    setIntroDone(false);
    setIntroToken((t) => t + 1);
  }, []);

  const handlePortalSelect = useCallback(
    (targetChapter: ChapterId, pos: [number, number, number]) => {
      setFocusOverride({
        position: [pos[0], 2.7, pos[2] + 4.4],
        target: [pos[0], 2.7, pos[2]],
        fov: 40,
      });
      const route = WORLD_CONFIGS[targetChapter].route;
      window.setTimeout(() => {
        navigate(route);
        setStation('stadium');
        setFocusOverride(null);
        setIntroToken((t) => t + 1);
      }, reducedMotion ? 80 : 620);
    },
    [navigate, reducedMotion]
  );

  const handleJerseySelect = useCallback(
    (exhibit: JerseyExhibit, pos: [number, number, number]) => {
      setSelectedJerseyId(exhibit.id);
      setJerseyFlipped(false);
      setFocusOverride({
        position: [pos[0], 2.9, pos[2] + 6.8],
        target: [pos[0], 2.75, pos[2]],
        fov: 38,
      });
    },
    []
  );

  const handleTrophySelect = useCallback(
    (trophy: TrophyExhibit, pos: [number, number, number]) => {
      setSelectedTrophyId(trophy.id);
      setFocusOverride({
        position: [pos[0] * 0.62, 3.0, pos[2] + 4.6],
        target: [pos[0], 2.6, pos[2]],
        fov: 38,
      });
    },
    []
  );

  const moveTimelineTo = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(TIMELINE_STOPS.length - 1, index));
    const stop = TIMELINE_STOPS[clamped];
    setTimelineIndex(clamped);
    const x = clamped % 2 === 0 ? -1.8 : 1.8;
    const z = 4 - clamped * 8.4;
    // Stay strictly in front of the previous arch (z + 8.4) so it never occludes the active frame
    setFocusOverride({
      position: [x * 0.28, 2.45, z + 6.4],
      target: [x, 2.1, z],
      fov: 45,
    });
    return stop;
  }, []);

  const handleTimelineSelect = useCallback(
    (index: number, _stop: TimelineStop, _pos: [number, number, number]) => {
      moveTimelineTo(index);
    },
    [moveTimelineTo]
  );

  const handleGallerySelect = useCallback(
    (image: ImageAsset, _index: number, pos: [number, number, number]) => {
      setSelectedGalleryId(image.id);
      const len = Math.hypot(pos[0], pos[2] - 1.5) || 1;
      const nx = pos[0] / len;
      const nz = (pos[2] - 1.5) / len;
      setFocusOverride({
        position: [pos[0] - nx * 5.2, 2.65, pos[2] - nz * 5.2],
        target: pos,
        fov: 40,
      });
    },
    []
  );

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

  const selectedJersey =
    JERSEY_EXHIBITS.find((j) => j.id === selectedJerseyId) ?? null;
  const selectedTrophy =
    TROPHY_EXHIBITS.find((t) => t.id === selectedTrophyId) ?? null;
  const activeStop = TIMELINE_STOPS[timelineIndex] ?? TIMELINE_STOPS[0];
  const activeGalleryImg =
    galleryImages.find((img) => img.id === selectedGalleryId) ?? null;

  const hardFallback = !profile.webglSupported || contextLost || Boolean(renderError);
  const showFallback = hardFallback || manualFallback;

  // Trigger a clean resize tick whenever returning from 2D Accessible mode so R3F matches viewport
  useEffect(() => {
    if (!showFallback) {
      requestAnimationFrame(() => {
        window.dispatchEvent(new Event('resize'));
      });
    }
  }, [showFallback]);

  const fallbackNode = showFallback ? (
    <UniverseFallback
      chapter={chapter}
      station={station}
      reason={
        manualFallback
          ? '2D accessible view selected by visitor'
          : renderError || (contextLost ? 'WebGL context lost' : profile.reason)
      }
      onSelectStation={selectStation}
      onTry3D={
        profile.webglSupported
          ? () => {
              intentionalUnmountRef.current = false;
              setContextLost(false);
              setRenderError(null);
              setQualityPref('auto');
              if (hardFallback) setCanvasKey((k) => k + 1);
            }
          : undefined
      }
    />
  ) : null;

  if (hardFallback) {
    return fallbackNode;
  }

  const loopActive = inView && tabVisible && !manualFallback;

  return (
    <>
      {fallbackNode}
      <section
        ref={stageRef}
        className="universe-stage"
        data-chapter={chapter}
        data-station={station}
        aria-labelledby={manualFallback ? undefined : 'universe-hero-title'}
        style={
          {
            display: manualFallback ? 'none' : undefined,
            '--u-primary': config.palette.primary,
            '--u-accent': config.palette.accent,
            '--u-surface': config.palette.uiSurface,
            '--u-text': config.palette.uiText,
            '--u-muted': config.palette.uiMuted,
          } as React.CSSProperties
        }
      >
      {/* Hidden shared HTML video element driving the 3D Cinema VideoTexture */}
      {activeVideo && (
        <video
          ref={attachVideoRef}
          className="universe-hidden-video"
          src={activeVideo.src}
          poster={activeVideo.poster}
          muted
          playsInline
          preload="metadata"
          crossOrigin="anonymous"
          aria-hidden="true"
        />
      )}

      {/* SINGLE Persistent WebGL Canvas across all 4 chapters */}
      <div className="universe-canvas-wrap" aria-label={`Interactive 3D ${config.stadiumName} scene`}>
        <CanvasErrorBoundary onError={(msg) => setRenderError(msg)}>
          <Canvas
            key={canvasKey}
            frameloop={loopActive ? 'always' : 'never'}
            shadows={profile.shadows}
            dpr={profile.dpr}
            camera={{ fov: config.camera.stadium.fov, near: 0.4, far: 300, position: [0, 4, 24] }}
            gl={{
              antialias: profile.antialias,
              powerPreference: 'high-performance',
              alpha: false,
            }}
            onCreated={({ gl }) => {
              const handleLost = (e: Event) => {
                e.preventDefault();
                // Ignore synthetic context-loss fired when switching to 2D fallback / unmounting
                if (!stageMountedRef.current || intentionalUnmountRef.current) return;
                setContextLost(true);
              };
              const handleRestored = () => {
                if (!stageMountedRef.current) return;
                setContextLost(false);
              };
              gl.domElement.addEventListener('webglcontextlost', handleLost);
              gl.domElement.addEventListener('webglcontextrestored', handleRestored);
            }}
          >
            <UniverseScene
              chapter={chapter}
              config={config}
              profile={profile}
              station={station}
              introToken={introToken}
              focusOverride={focusOverride}
              reducedMotion={reducedMotion}
              kickNonce={kickNonce}
              selectedJerseyId={selectedJerseyId}
              jerseyFlipped={jerseyFlipped}
              selectedTrophyId={selectedTrophyId}
              timelineIndex={timelineIndex}
              selectedGalleryImageId={selectedGalleryId}
              activeVideo={activeVideo}
              videoEl={videoEl}
              onIntroComplete={() => setIntroDone(true)}
              onBallSelect={() => {
                setFocusOverride(null);
                setStation('ball');
              }}
              onPortalSelect={handlePortalSelect}
              onJerseySelect={handleJerseySelect}
              onTrophySelect={handleTrophySelect}
              onTimelineSelect={handleTimelineSelect}
              onGallerySelect={handleGallerySelect}
            />
          </Canvas>
        </CanvasErrorBoundary>
      </div>

      {/* Subtle architectural gradient scrim so typography always meets WCAG AA */}
      <div className="universe-scrim" aria-hidden="true" />

      {/* Top Utility Bar inside Stage */}
      <div className="universe-topbar">
        <div className="universe-badge">
          <span className="universe-badge-dot" aria-hidden="true" />
          <span>{config.stadiumName}</span>
          <small>{config.era}</small>
        </div>

        <div className="universe-utilities">
          <button
            type="button"
            className="universe-util-btn"
            onClick={replayIntro}
            title="Replay cinematic tunnel intro"
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Replay Intro</span>
          </button>

          <label className="universe-quality-select">
            <span className="sr-only">3D graphics quality</span>
            <select
              value={qualityPref}
              onChange={(e) => {
                const next = e.target.value as QualityPreference;
                intentionalUnmountRef.current = next === 'fallback';
                if (next !== 'fallback') {
                  setContextLost(false);
                  setRenderError(null);
                  if (qualityPref === 'fallback') setCanvasKey((k) => k + 1);
                }
                setQualityPref(next);
              }}
              aria-label="3D graphics quality"
            >
              <option value="auto">Auto ({profile.tier})</option>
              <option value="high">High (Desktop)</option>
              <option value="balanced">Balanced (Tablet)</option>
              <option value="lite">Lite (Mobile)</option>
              <option value="fallback">2D Accessible</option>
            </select>
          </label>
        </div>
      </div>

      {/* Primary Hero Headline (exact one <h1> per chapter route) */}
      <div className={`universe-hero-copy${station === 'stadium' ? '' : ' is-compact'}`}>
        <p className="universe-kicker">
          Chapter {chapterData.index} · {chapterData.name} · #{config.jerseyNumber}
        </p>
        <h1 id="universe-hero-title" className="universe-title">
          {chapterData.hero.headline}
        </h1>
        {station === 'stadium' && (
          <>
            <p className="universe-dek">{chapterData.hero.dek}</p>
            <p className="universe-meta">
              {chapterData.hero.meta} · {config.stadiumSubtitle}
            </p>
            <div className="universe-hero-actions">
              <button
                type="button"
                className="universe-cta"
                onClick={() => selectStation('portals')}
              >
                Explore 4 Worlds
              </button>
              <button
                type="button"
                className="universe-cta universe-cta--ghost"
                onClick={() => selectStation('trophies')}
              >
                Trophy Museum
              </button>
            </div>
          </>
        )}
        {station === 'stadium' && !introDone && !reducedMotion && (
          <p className="universe-intro-hint">Tunnel camera active · drag to look around</p>
        )}
      </div>

      {/* Contextual Station Plaque (Ball, Portals, Jerseys, Trophies, Timeline, Gallery, Cinema) */}
      {station !== 'stadium' && (
        <aside className="universe-plaque" aria-live="polite">
          {station === 'ball' && (
            <>
              <p className="universe-plaque-kicker">Interactive 3D Football · {config.label}</p>
              <h2 className="universe-plaque-title">32-Panel Match Sphere</h2>
              <p className="universe-plaque-text">
                Procedural truncated-icosahedron seam map (12 pentagons, 20 hexagons) with leather
                bump, roughness and clearcoat sheen. Drag directly on the ball to spin.
              </p>
              <div className="universe-plaque-actions">
                <button
                  type="button"
                  className="universe-cta"
                  onClick={() => setKickNonce((n) => n + 1)}
                >
                  Kick &amp; Spin
                </button>
                <button
                  type="button"
                  className="universe-cta universe-cta--ghost"
                  onClick={() => selectStation('stadium')}
                >
                  Back to Pitch
                </button>
              </div>
            </>
          )}

          {station === 'portals' && (
            <>
              <p className="universe-plaque-kicker">Chapter Gateways</p>
              <h2 className="universe-plaque-title">Four Football Worlds</h2>
              <p className="universe-plaque-text">
                Click any portal inside the arena or use the accessible links below to transition
                architectural stadiums, lighting and archives.
              </p>
              <div className="universe-portal-links">
                {WORLD_ORDER.map((id) => {
                  const wc = WORLD_CONFIGS[id];
                  return (
                    <Link
                      key={id}
                      to={wc.route}
                      className={`universe-chip${id === chapter ? ' is-active' : ''}`}
                      onClick={() => {
                        setStation('stadium');
                        setFocusOverride(null);
                      }}
                    >
                      {wc.code} · {wc.label}
                    </Link>
                  );
                })}
              </div>
            </>
          )}

          {station === 'jerseys' && (
            <>
              <p className="universe-plaque-kicker">Kit Vault · Photographic Exhibition</p>
              <h2 className="universe-plaque-title">
                {selectedJersey ? `${selectedJersey.club} #${selectedJersey.number}` : 'Select a Kit'}
              </h2>
              <p className="universe-plaque-text">
                {selectedJersey
                  ? jerseyFlipped
                    ? selectedJersey.secondaryCaption
                    : selectedJersey.primaryCaption
                  : 'Inspect verified club kit photography from front and back angles.'}
              </p>
              <p className="universe-disclaimer">
                Authentic verified photography on sculpted display blades (no unverified 3D cloth mesh claimed).
              </p>
              <div className="universe-plaque-actions">
                {selectedJersey && (
                  <button
                    type="button"
                    className="universe-cta"
                    onClick={() => setJerseyFlipped((f) => !f)}
                  >
                    {jerseyFlipped ? 'Show Front' : 'Flip to Back'}
                  </button>
                )}
                {focusOverride && (
                  <button
                    type="button"
                    className="universe-cta universe-cta--ghost"
                    onClick={() => setFocusOverride(null)}
                  >
                    View All 4
                  </button>
                )}
              </div>
            </>
          )}

          {station === 'trophies' && (
            <>
              <p className="universe-plaque-kicker">
                {selectedTrophy
                  ? `${selectedTrophy.category.toUpperCase()} · ${selectedTrophy.countLabel}`
                  : 'Trophy Rotunda'}
              </p>
              <h2 className="universe-plaque-title">
                {selectedTrophy ? selectedTrophy.name : 'Select a Trophy Exhibit'}
              </h2>
              <p className="universe-plaque-text">
                {selectedTrophy
                  ? `${selectedTrophy.years} — ${selectedTrophy.summary}`
                  : 'Click any sculpture on the plinth ring to approach and read its verified competition record.'}
              </p>
              <div className="universe-portal-links">
                {TROPHY_EXHIBITS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`universe-chip${selectedTrophyId === t.id ? ' is-active' : ''}`}
                    onClick={() => {
                      const x = Math.sin(t.angle) * (t.radius + 1.8);
                      const z = -Math.cos(t.angle) * t.radius + 1.2;
                      handleTrophySelect(t, [x, 0, z]);
                    }}
                  >
                    {t.name} {t.countLabel}
                  </button>
                ))}
              </div>
              <p className="universe-disclaimer">
                Stylized procedural metallic sculptures — not official FIFA/UEFA/CONMEBOL CAD scans.
              </p>
            </>
          )}

          {station === 'timeline' && (
            <>
              <p className="universe-plaque-kicker">
                {activeStop.year} · {activeStop.location}
              </p>
              <h2 className="universe-plaque-title">{activeStop.title}</h2>
              <p className="universe-plaque-text">{activeStop.summary}</p>
              <div className="universe-plaque-actions">
                <button
                  type="button"
                  className="universe-cta universe-cta--ghost"
                  disabled={timelineIndex <= 0}
                  onClick={() => moveTimelineTo(timelineIndex - 1)}
                  aria-label="Previous timeline moment"
                >
                  <ChevronLeft size={16} /> Prev
                </button>
                <span className="universe-counter">
                  {timelineIndex + 1} / {TIMELINE_STOPS.length}
                </span>
                <button
                  type="button"
                  className="universe-cta"
                  disabled={timelineIndex >= TIMELINE_STOPS.length - 1}
                  onClick={() => moveTimelineTo(timelineIndex + 1)}
                  aria-label="Next timeline moment"
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </>
          )}

          {station === 'gallery' && (
            <>
              <p className="universe-plaque-kicker">
                Spatial Gallery · {galleryImages.length} Unique Frames
              </p>
              <h2 className="universe-plaque-title">
                {activeGalleryImg ? activeGalleryImg.caption : `${config.label} Photo Rotunda`}
              </h2>
              <p className="universe-plaque-text">
                {activeGalleryImg
                  ? `${activeGalleryImg.credit.author} · ${activeGalleryImg.credit.license}`
                  : 'Select any curved wall frame to focus camera and preserve intrinsic proportions.'}
              </p>
              <div className="universe-plaque-actions">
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
                    <Expand size={14} /> Open Lightbox
                  </button>
                )}
                {focusOverride && (
                  <button
                    type="button"
                    className="universe-cta universe-cta--ghost"
                    onClick={() => {
                      setFocusOverride(null);
                      setSelectedGalleryId(null);
                    }}
                  >
                    Reset Wall View
                  </button>
                )}
              </div>
            </>
          )}

          {station === 'cinema' && (
            <>
              <p className="universe-plaque-kicker">
                {activeVideo ? 'Stadium Jumbotron · Silent Archive Footage' : 'Photographic Stage'}
              </p>
              <h2 className="universe-plaque-title">
                {activeVideo ? activeVideo.title : `${config.label} — No Verified Video`}
              </h2>
              <p className="universe-plaque-text">
                {activeVideo
                  ? videoError
                    ? 'Unable to decode this clip in the current browser.'
                    : activeVideo.description
                  : `No verified ${config.label} match footage is cleared in this archive; the jumbotron displays authentic verified photography instead.`}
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
                      className={`universe-chip${idx === videoIdx ? ' is-active' : ''}`}
                      onClick={() => setVideoIdx(idx)}
                    >
                      {v.title}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </aside>
      )}

      {/* Bottom Interactive Station Dock */}
      <nav className="universe-station-dock" aria-label="3D exhibition stations">
        {STATIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className={`universe-station-btn${station === s.id ? ' is-active' : ''}`}
            aria-pressed={station === s.id}
            onClick={() => selectStation(s.id)}
            title={`${s.label} (${s.shortcut}) — ${s.description}`}
          >
            <small aria-hidden="true">{s.shortcut}</small>
            <span>{s.shortLabel}</span>
          </button>
        ))}
      </nav>

      {/* Scroll-down indicator on Stadium view */}
      {station === 'stadium' && (
        <a href="#chapter-narrative" className="universe-scroll-cue">
          Scroll to chapter archive
        </a>
      )}

        <ImageLightbox
          images={galleryImages}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      </section>
    </>
  );
}
