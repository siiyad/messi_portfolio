import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { ChapterId } from '../data/media/images';
import { scrollToElement } from '../lib/scroll';
import type { CameraFocusOverride } from './CameraController';
import { JERSEY_EXHIBITS, TIMELINE_STOPS } from './exhibitionData';
import type {
  DeviceProfile,
  QualityPreference,
  StationId,
  StoryStageId,
  TrophyCategory,
  WebGLDiagnostics,
  WebGLDiagnosticStatus,
} from './types';
import { detectDeviceProfile } from './webglProfile';
import { STAGE_TO_STATION } from './worldConfig';

export interface LiveTelemetry {
  fpsEstimate: number;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  canvasWidth: number;
  canvasHeight: number;
  canvasMounted: boolean;
}

declare global {
  interface Window {
    __MESSI_UNIVERSE_DIAG__?: WebGLDiagnostics;
  }
}

export interface UniverseContextValue {
  chapter: ChapterId;
  setChapter: (chapter: ChapterId) => void;
  stage: StoryStageId;
  setStage: (stage: StoryStageId) => void;
  station: StationId;
  stageProgress: number;
  setStageProgress: (p: number) => void;
  timelineScrollProgressRef: React.MutableRefObject<number>;
  stadiumBlendRef: React.MutableRefObject<number>;

  qualityPref: QualityPreference;
  setQualityPref: (pref: QualityPreference) => void;
  profile: DeviceProfile;

  canvasKey: number;
  contextLost: boolean;
  setContextLost: (lost: boolean) => void;
  renderError: string | null;
  setRenderError: (err: string | null) => void;
  intentionalUnmountRef: React.MutableRefObject<boolean>;
  retry3D: () => void;

  diagnosticStatus: WebGLDiagnosticStatus;
  telemetryRef: React.MutableRefObject<LiveTelemetry>;
  texturesReady: boolean;
  setTexturesReady: (ready: boolean) => void;

  introToken: number;
  introDone: boolean;
  setIntroDone: (done: boolean) => void;
  replayIntro: () => void;

  focusOverride: CameraFocusOverride | null;
  setFocusOverride: (override: CameraFocusOverride | null) => void;

  kickNonce: number;
  kickBall: () => void;

  selectedJerseyId: string | null;
  setSelectedJerseyId: (id: string | null) => void;
  jerseyFlipped: boolean;
  setJerseyFlipped: React.Dispatch<React.SetStateAction<boolean>>;
  jerseyZoomed: boolean;
  setJerseyZoomed: React.Dispatch<React.SetStateAction<boolean>>;

  selectedTrophyId: string | null;
  setSelectedTrophyId: (id: string | null) => void;
  trophyCategory: TrophyCategory | 'all';
  setTrophyCategory: (cat: TrophyCategory | 'all') => void;

  timelineIndex: number;
  setTimelineIndex: (index: number) => void;

  selectedGalleryId: string | null;
  setSelectedGalleryId: (id: string | null) => void;

  jumpToStage: (stageId: StoryStageId) => void;
}

const UniverseContext = createContext<UniverseContextValue | null>(null);

export function UniverseProvider({
  chapter: initialChapter,
  children,
}: {
  chapter: ChapterId;
  children: ReactNode;
}) {
  const [chapter, setChapter] = useState<ChapterId>(initialChapter);
  const [stage, setStageState] = useState<StoryStageId>('entrance');
  const [stageProgress, setStageProgress] = useState(0);

  const [qualityPref, setQualityPrefState] = useState<QualityPreference>('auto');
  const [canvasKey, setCanvasKey] = useState(0);
  const [contextLost, setContextLost] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [texturesReady, setTexturesReady] = useState(false);
  const intentionalUnmountRef = useRef(false);

  const [introToken, setIntroToken] = useState(1);
  const [introDone, setIntroDone] = useState(false);
  const [focusOverride, setFocusOverride] = useState<CameraFocusOverride | null>(null);
  const [kickNonce, setKickNonce] = useState(0);

  const [selectedJerseyId, setSelectedJerseyId] = useState<string | null>(
    JERSEY_EXHIBITS.find((j) => j.chapter === initialChapter)?.id ?? JERSEY_EXHIBITS[0].id
  );
  const [jerseyFlipped, setJerseyFlipped] = useState(false);
  const [jerseyZoomed, setJerseyZoomed] = useState(false);
  const [selectedTrophyId, setSelectedTrophyId] = useState<string | null>('world-cup');
  const [trophyCategory, setTrophyCategory] = useState<TrophyCategory | 'all'>('all');
  const [timelineIndex, setTimelineIndex] = useState(0);
  const [selectedGalleryId, setSelectedGalleryId] = useState<string | null>(null);

  const timelineScrollProgressRef = useRef(0);
  const stadiumBlendRef = useRef(0);
  const telemetryRef = useRef<LiveTelemetry>({
    fpsEstimate: 0,
    cameraPosition: [0, 4, 24],
    cameraTarget: [0, 3, -5],
    canvasWidth: 0,
    canvasHeight: 0,
    canvasMounted: false,
  });

  // Sync active chapter from router changes without remounting WebGL
  useEffect(() => {
    setChapter((prev) => {
      if (prev === initialChapter) return prev;
      setStageState('entrance');
      setFocusOverride(null);
      setIntroDone(false);
      setIntroToken((t) => t + 1);
      setSelectedGalleryId(null);
      setJerseyFlipped(false);
      setJerseyZoomed(false);
      setSelectedJerseyId(
        JERSEY_EXHIBITS.find((j) => j.chapter === initialChapter)?.id ?? JERSEY_EXHIBITS[0].id
      );
      setTimelineIndex(0);
      timelineScrollProgressRef.current = 0;
      stadiumBlendRef.current = 0;
      return initialChapter;
    });
  }, [initialChapter]);

  const manualFallback = qualityPref === 'fallback';
  const profile = useMemo(
    () => detectDeviceProfile(qualityPref),
    [qualityPref]
  );

  const station: StationId = STAGE_TO_STATION[stage];

  const diagnosticStatus: WebGLDiagnosticStatus = useMemo(() => {
    if (!profile.webglSupported) return 'webgl-unavailable';
    if (renderError || contextLost) return 'error';
    if (manualFallback) return 'fallback';
    if (!texturesReady && !introDone) return 'loading';
    if (profile.isSoftwareRenderer || profile.tier === 'mobile') return 'low-performance';
    return 'active';
  }, [profile.webglSupported, profile.isSoftwareRenderer, profile.tier, renderError, contextLost, manualFallback, texturesReady, introDone]);

  // Publish live non-intrusive diagnostic snapshot for dev/QA tooling (zero React thrash)
  useEffect(() => {
    const syncDiag = () => {
      const t = telemetryRef.current;
      window.__MESSI_UNIVERSE_DIAG__ = {
        status: diagnosticStatus,
        reason: renderError || (contextLost ? 'WebGL context lost' : profile.reason),
        tier: profile.tier,
        webglVersion: profile.webglVersion,
        rendererName: profile.rendererName,
        maxTextureSize: profile.maxTextureSize,
        canvasWidth: t.canvasWidth,
        canvasHeight: t.canvasHeight,
        canvasMounted: t.canvasMounted,
        fpsEstimate: Math.round(t.fpsEstimate),
        cameraPosition: t.cameraPosition,
        cameraTarget: t.cameraTarget,
        activeChapter: chapter,
        activeStage: stage,
        activeStation: station,
        contextLost,
        errorMessage: renderError,
        texturesReady,
      };
    };

    syncDiag();
    const timer = window.setInterval(syncDiag, 600);
    return () => window.clearInterval(timer);
  }, [diagnosticStatus, renderError, contextLost, profile, chapter, stage, station, texturesReady]);

  const setQualityPref = useCallback(
    (next: QualityPreference) => {
      intentionalUnmountRef.current = next === 'fallback';
      if (next !== 'fallback') {
        setContextLost(false);
        setRenderError(null);
        if (qualityPref === 'fallback') setCanvasKey((k) => k + 1);
      }
      setQualityPrefState(next);
    },
    [qualityPref]
  );

  const retry3D = useCallback(() => {
    intentionalUnmountRef.current = false;
    setContextLost(false);
    setRenderError(null);
    setQualityPrefState('auto');
    setCanvasKey((k) => k + 1);
  }, []);

  const setStage = useCallback((next: StoryStageId) => {
    setStageState((prev) => {
      if (prev === next) return prev;
      return next;
    });
  }, []);

  const jumpToStage = useCallback((stageId: StoryStageId) => {
    setFocusOverride(null);
    setStageState(stageId);
    const el = document.getElementById(`story-${stageId}`);
    if (el) {
      scrollToElement(el, 0);
    }
  }, []);

  const replayIntro = useCallback(() => {
    setFocusOverride(null);
    setStageState('entrance');
    setIntroDone(false);
    setIntroToken((t) => t + 1);
    const el = document.getElementById('story-entrance');
    if (el) scrollToElement(el, 0);
  }, []);

  const kickBall = useCallback(() => {
    setKickNonce((n) => n + 1);
  }, []);

  const safeSetTimelineIndex = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(TIMELINE_STOPS.length - 1, index));
    setTimelineIndex(clamped);
    timelineScrollProgressRef.current = clamped / Math.max(1, TIMELINE_STOPS.length - 1);
  }, []);

  const value: UniverseContextValue = {
    chapter,
    setChapter,
    stage,
    setStage,
    station,
    stageProgress,
    setStageProgress,
    timelineScrollProgressRef,
    stadiumBlendRef,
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
    texturesReady,
    setTexturesReady,
    introToken,
    introDone,
    setIntroDone,
    replayIntro,
    focusOverride,
    setFocusOverride,
    kickNonce,
    kickBall,
    selectedJerseyId,
    setSelectedJerseyId,
    jerseyFlipped,
    setJerseyFlipped,
    jerseyZoomed,
    setJerseyZoomed,
    selectedTrophyId,
    setSelectedTrophyId,
    trophyCategory,
    setTrophyCategory,
    timelineIndex,
    setTimelineIndex: safeSetTimelineIndex,
    selectedGalleryId,
    setSelectedGalleryId,
    jumpToStage,
  };

  return <UniverseContext.Provider value={value}>{children}</UniverseContext.Provider>;
}

export function useUniverse(): UniverseContextValue {
  const ctx = useContext(UniverseContext);
  if (!ctx) throw new Error('useUniverse must be used inside <UniverseProvider>.');
  return ctx;
}
