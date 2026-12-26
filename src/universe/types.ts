import type { ChapterId } from '../data/media/images';

export type StationId =
  | 'stadium'
  | 'ball'
  | 'trophies'
  | 'jerseys'
  | 'cinema'
  | 'gallery'
  | 'timeline'
  | 'portals';

export type StoryStageId =
  | 'entrance'
  | 'reveal'
  | 'moment'
  | 'career'
  | 'ball'
  | 'trophies'
  | 'jerseys'
  | 'cinema'
  | 'gallery'
  | 'timeline'
  | 'portals';

export type QualityTier = 'desktop' | 'tablet' | 'mobile' | 'fallback';

export type QualityPreference = 'auto' | 'high' | 'balanced' | 'lite' | 'fallback';

export type WebGLDiagnosticStatus =
  | 'loading'
  | 'active'
  | 'low-performance'
  | 'fallback'
  | 'webgl-unavailable'
  | 'error';

export interface WebGLDiagnostics {
  status: WebGLDiagnosticStatus;
  reason: string;
  tier: QualityTier;
  webglVersion: string;
  rendererName: string;
  maxTextureSize: number;
  canvasWidth: number;
  canvasHeight: number;
  canvasMounted: boolean;
  fpsEstimate: number;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  activeChapter: ChapterId;
  activeStage: StoryStageId;
  activeStation: StationId;
  contextLost: boolean;
  errorMessage: string | null;
  texturesReady: boolean;
}

export interface DeviceProfile {
  tier: QualityTier;
  webglSupported: boolean;
  webglVersion: string;
  rendererName: string;
  maxTextureSize: number;
  isSoftwareRenderer: boolean;
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  seatCount: number;
  particleCount: number;
  pixelRatioCap: number;
  antialias: boolean;
  enableShaders: boolean;
  reason: string;
}

export interface WorldPalette {
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  fog: string;
  primary: string;
  secondary: string;
  accent: string;
  seatA: string;
  seatB: string;
  seatC: string;
  pitchDark: string;
  pitchLight: string;
  concrete: string;
  steel: string;
  floodlight: string;
  glow: string;
  ledA: string;
  ledB: string;
  uiSurface: string;
  uiText: string;
  uiMuted: string;
}

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  /** Offset added on portrait/mobile viewports to keep subjects unclipped. */
  mobileZoomFactor?: number;
  mobileYOffset?: number;
}

export interface WorldConfig {
  id: ChapterId;
  route: string;
  code: string;
  label: string;
  stadiumName: string;
  stadiumSubtitle: string;
  architectureStyle: 'oval-bowl' | 'grand-cantilever' | 'scalloped-rib' | 'modular-vice';
  city: string;
  era: string;
  jerseyNumber: string;
  ledBannerText: string;
  heroImageId: string;
  palette: WorldPalette;
  sunPosition: [number, number, number];
  sunColor: string;
  ambientIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  keyIntensity: number;
  rimColor: string;
  rimIntensity: number;
  fogNear: number;
  fogFar: number;
  pitchRoughness: number;
  wetPitch: boolean;
  camera: Record<StationId, CameraPreset>;
  storyCameras: Record<'entrance' | 'reveal' | 'moment' | 'career', CameraPreset>;
}

export type TrophyCategory = 'international' | 'club' | 'individual';

export type TrophySculptureKind =
  | 'world-cup'
  | 'copa-america'
  | 'finalissima'
  | 'olympic-gold'
  | 'champions-league'
  | 'la-liga'
  | 'mls-cup'
  | 'ballon-dor'
  | 'golden-shoe';

export interface TrophyExhibit {
  id: string;
  kind: TrophySculptureKind;
  name: string;
  category: TrophyCategory;
  chapter: ChapterId | 'all';
  countLabel: string;
  years: string;
  competition: string;
  summary: string;
  verifiedSource: string;
  metalColor: string;
  metalAccent: string;
  metalness: number;
  roughness: number;
  angle: number;
  radius: number;
}

export interface JerseyExhibit {
  id: string;
  chapter: ChapterId;
  club: string;
  seasonNote: string;
  number: string;
  primaryImageId: string;
  secondaryImageId: string;
  primaryCaption: string;
  secondaryCaption: string;
  colors: [string, string, string];
  presentationNote: string;
  verifiedSource: string;
}

export interface TimelineStop {
  id: string;
  year: string;
  title: string;
  location: string;
  chapter: ChapterId;
  category: 'origin' | 'debut' | 'trophy' | 'record' | 'move' | 'farewell';
  summary: string;
  imageId: string;
  statHighlight?: string;
}

export interface StationMeta {
  id: StationId;
  label: string;
  shortLabel: string;
  description: string;
  shortcut: string;
}

export interface StoryStageMeta {
  id: StoryStageId;
  index: string;
  label: string;
  shortLabel: string;
  station: StationId;
  description: string;
}
