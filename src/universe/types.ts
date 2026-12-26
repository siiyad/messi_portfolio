import type { ChapterId } from '../data/media/images';

export type StationId =
  | 'stadium'
  | 'ball'
  | 'portals'
  | 'jerseys'
  | 'trophies'
  | 'timeline'
  | 'gallery'
  | 'cinema';

export type QualityTier = 'desktop' | 'tablet' | 'mobile' | 'fallback';

export type QualityPreference = 'auto' | 'high' | 'balanced' | 'lite' | 'fallback';

export interface DeviceProfile {
  tier: QualityTier;
  webglSupported: boolean;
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
}

export type TrophyCategory = 'international' | 'club' | 'individual';

export type TrophySculptureKind =
  | 'world-cup'
  | 'copa-america'
  | 'champions-league'
  | 'la-liga'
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
