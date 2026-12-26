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
import { useNavigate } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import type { ChapterId, ImageAsset } from '../data/media/images';
import { getVideosByChapter } from '../data/media/videos';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';
import { useUniverse } from './UniverseContext';
import { UniverseFallback } from './UniverseFallback';
import { UniverseScene } from './UniverseScene';
import type {
  JerseyExhibit,
  QualityPreference,
  StationId,
  StoryStageId,
  TimelineStop,
  TrophyExhibit,
} from './types';
import { STORY_STAGES, WORLD_CONFIGS } from './worldConfig';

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

interface UniverseStageProps {
  shellInView: boolean;
  videoEl: HTMLVideoElement | null;
  activeVideoIdx: number;
  onOpenGalleryLightbox?: (index: number) => void;
}

/**
 * Single persistent sticky 3D Canvas viewport spanning the entire chapter storytelling shell.
 * - NEVER unmounts across route transitions between Argentina, Barcelona, PSG & Inter Miami.
 * - Stays alive throughout ALL 11 storytelling sections (01 Enter Stadium -> 11 Chapter Portals).
 * - Pauses (`frameloop="never"`) ONLY when the entire experience shell is off-screen, tab is hidden,
 *   or visitor chooses Accessible 2D mode.
 * - Uses `frameloop="demand"` when reduced motion is enabled and scene is idle.
 */
export function UniverseStage({
  shellInView,
  videoEl,
  activeVideoIdx,
  onOpenGalleryLightbox,
}: UniverseStageProps) {
  const navigate = useNavigate();
  const reducedMotion = usePrefersReducedMotion();
  const stageMountedRef = useRef(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [showDevHud, setShowDevHud] = useState(false);

  const {
    chapter,
    stage,
    station,
    qualityPref,
    setQualityPref,
    profile,
    canvasKey,
    contextLost,
    setContextLost,
    renderError,
    setRenderError,
    intentionalUnmountRef,
    retry3D,
    diagnosticStatus,
    telemetryRef,
    setTexturesReady,
    introToken,
    setIntroDone,
    replayIntro,
    focusOverride,
    setFocusOverride,
    kickNonce,
    selectedJerseyId,
    setSelectedJerseyId,
    jerseyFlipped,
    setJerseyFlipped,
    selectedTrophyId,
    setSelectedTrophyId,
    trophyCategory,
    timelineIndex,
    setTimelineIndex,
    selectedGalleryId,
    setSelectedGalleryId,
    timelineScrollProgressRef,
    jumpToStage,
  } = useUniverse();

  const videos = useMemo(() => getVideosByChapter(chapter), [chapter]);
  const activeVideo = station === 'cinema' ? (videos[activeVideoIdx] ?? null) : null;
  const config = WORLD_CONFIGS[chapter];

  useEffect(() => {
    stageMountedRef.current = true;
    return () => {
      stageMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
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
      }, reducedMotion ? 80 : 620);
    },
    [navigate, reducedMotion, setFocusOverride]
  );

  const handleJerseySelect = useCallback(
    (exhibit: JerseyExhibit, pos: [number, number, number]) => {
      setSelectedJerseyId(exhibit.id);
      setJerseyFlipped(false);
      setFocusOverride({
        position: [pos[0], 2.85, pos[2] + 6.4],
        target: [pos[0], 2.75, pos[2]],
        fov: 38,
      });
    },
    [setFocusOverride, setJerseyFlipped, setSelectedJerseyId]
  );

  const handleTrophySelect = useCallback(
    (trophy: TrophyExhibit, pos: [number, number, number]) => {
      setSelectedTrophyId(trophy.id);
      setFocusOverride({
        position: [pos[0] * 0.58, 3.0, pos[2] + 4.8],
        target: [pos[0], 2.6, pos[2]],
        fov: 38,
      });
    },
    [setFocusOverride, setSelectedTrophyId]
  );

  const handleTimelineSelect = useCallback(
    (index: number, _stop: TimelineStop, pos: [number, number, number]) => {
      setTimelineIndex(index);
      setFocusOverride({
        position: [pos[0] * 0.28, 2.5, pos[2] + 6.6],
        target: [pos[0], 2.05, pos[2]],
        fov: 45,
      });
    },
    [setFocusOverride, setTimelineIndex]
  );

  const handleGallerySelect = useCallback(
    (image: ImageAsset, index: number, pos: [number, number, number]) => {
      setSelectedGalleryId(image.id);
      const len = Math.hypot(pos[0], pos[2] - 1.5) || 1;
      const nx = pos[0] / len;
      const nz = (pos[2] - 1.5) / len;
      setFocusOverride({
        position: [pos[0] - nx * 5.2, 2.65, pos[2] - nz * 5.2],
        target: pos,
        fov: 40,
      });
      if (selectedGalleryId === image.id) {
        onOpenGalleryLightbox?.(index);
      }
    },
    [onOpenGalleryLightbox, selectedGalleryId, setFocusOverride, setSelectedGalleryId]
  );

  const mapStationToStage = (st: StationId): StoryStageId => {
    const found = STORY_STAGES.find((s) => s.station === st);
    return found?.id ?? 'entrance';
  };

  const manualFallback = qualityPref === 'fallback';
  const hardFallback = !profile.webglSupported || contextLost || Boolean(renderError);
  const showFallback = hardFallback || manualFallback;

  useEffect(() => {
    if (!showFallback) {
      requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    }
  }, [showFallback]);

  const loopActive = shellInView && tabVisible && !showFallback;
  const frameloop: 'always' | 'demand' | 'never' = loopActive
    ? reducedMotion
      ? 'demand'
      : 'always'
    : 'never';

  if (showFallback) {
    return (
      <UniverseFallback
        chapter={chapter}
        station={station}
        status={diagnosticStatus}
        reason={
          manualFallback
            ? 'Accessible 2D mode selected by visitor.'
            : renderError || (contextLost ? 'WebGL context lost.' : profile.reason)
        }
        onSelectStation={(st) => jumpToStage(mapStationToStage(st))}
        onTry3D={profile.webglSupported ? retry3D : undefined}
      />
    );
  }

  return (
    <div
      className="universe-sticky-viewport"
      data-chapter={chapter}
      data-stage={stage}
      data-station={station}
      data-webgl-status={diagnosticStatus}
      style={
        {
          '--u-primary': config.palette.primary,
          '--u-accent': config.palette.accent,
          '--u-surface': config.palette.uiSurface,
          '--u-text': config.palette.uiText,
          '--u-muted': config.palette.uiMuted,
        } as React.CSSProperties
      }
    >
      <div className="universe-canvas-wrap" aria-label={`Interactive 3D ${config.stadiumName} world`}>
        <CanvasErrorBoundary onError={(msg) => setRenderError(msg)}>
          <Canvas
            key={canvasKey}
            frameloop={frameloop}
            shadows={profile.shadows}
            dpr={profile.dpr}
            camera={{
              fov: config.camera.stadium.fov,
              near: 0.4,
              far: 320,
              position: config.camera.stadium.position,
            }}
            gl={{
              antialias: profile.antialias,
              powerPreference: 'high-performance',
              alpha: false,
            }}
            onCreated={({ gl }) => {
              telemetryRef.current.canvasMounted = true;
              telemetryRef.current.canvasWidth = gl.domElement.clientWidth;
              telemetryRef.current.canvasHeight = gl.domElement.clientHeight;

              const handleLost = (e: Event) => {
                e.preventDefault();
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
              stage={stage}
              station={station}
              introToken={introToken}
              focusOverride={focusOverride}
              reducedMotion={reducedMotion}
              kickNonce={kickNonce}
              selectedJerseyId={selectedJerseyId}
              jerseyFlipped={jerseyFlipped}
              selectedTrophyId={selectedTrophyId}
              trophyCategory={trophyCategory}
              timelineIndex={timelineIndex}
              selectedGalleryImageId={selectedGalleryId}
              activeVideo={activeVideo}
              videoEl={videoEl}
              timelineScrollProgressRef={timelineScrollProgressRef}
              telemetryRef={telemetryRef}
              onTexturesReady={() => setTexturesReady(true)}
              onIntroComplete={() => setIntroDone(true)}
              onBallSelect={() => jumpToStage('ball')}
              onPortalSelect={handlePortalSelect}
              onJerseySelect={handleJerseySelect}
              onTrophySelect={handleTrophySelect}
              onTimelineSelect={handleTimelineSelect}
              onGallerySelect={handleGallerySelect}
            />
          </Canvas>
        </CanvasErrorBoundary>
      </div>

      {/* Subtle directional vignette scrim keeping headlines legible without covering the 3D arena */}
      <div className="universe-scrim" aria-hidden="true" />

      {/* Minimal Top HUD anchored inside sticky viewport */}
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
            title="Replay cinematic stadium entrance"
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>Replay</span>
          </button>

          <label className="universe-quality-select">
            <span className="sr-only">3D graphics quality</span>
            <select
              value={qualityPref}
              onChange={(e) => setQualityPref(e.target.value as QualityPreference)}
              aria-label="3D graphics quality"
            >
              <option value="auto">Auto ({profile.tier})</option>
              <option value="high">High</option>
              <option value="balanced">Balanced</option>
              <option value="lite">Lite</option>
              <option value="fallback">2D Accessible</option>
            </select>
          </label>

          {import.meta.env.DEV && (
            <button
              type="button"
              className="universe-util-btn"
              onClick={() => setShowDevHud((v) => !v)}
            >
              Diag
            </button>
          )}
        </div>
      </div>

      {/* Development-only WebGL diagnostic drawer (never exposed in production builds) */}
      {import.meta.env.DEV && showDevHud && (
        <aside className="universe-dev-hud" aria-label="WebGL diagnostics">
          <div>Status: <strong>{diagnosticStatus}</strong></div>
          <div>Renderer: {profile.rendererName}</div>
          <div>API: {profile.webglVersion} · Tier: {profile.tier}</div>
          <div>Stage: {stage} ({station})</div>
          <div>Frameloop: {frameloop}</div>
        </aside>
      )}
    </div>
  );
}
