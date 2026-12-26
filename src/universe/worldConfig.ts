import type { ChapterId } from '../data/media/images';
import type { StationId, StationMeta, StoryStageId, StoryStageMeta, WorldConfig } from './types';

export const STORY_STAGES: readonly StoryStageMeta[] = [
  {
    id: 'entrance',
    index: '01',
    label: 'Enter the Stadium',
    shortLabel: 'Arena',
    station: 'stadium',
    description: 'Cinematic architectural reveal unique to each club world.',
  },
  {
    id: 'reveal',
    index: '02',
    label: 'Reveal Lionel Messi',
    shortLabel: 'Portrait',
    station: 'stadium',
    description: 'Authentic verified photography anchored inside the stadium monolith.',
  },
  {
    id: 'moment',
    index: '03',
    label: 'The Iconic Moment',
    shortLabel: 'Moment',
    station: 'stadium',
    description: 'The defining frame and date of this chapter.',
  },
  {
    id: 'career',
    index: '04',
    label: 'Career & Records',
    shortLabel: 'Records',
    station: 'stadium',
    description: 'Verified appearances, goals, honours and career timeline notes.',
  },
  {
    id: 'ball',
    index: '05',
    label: 'Football Exhibition',
    shortLabel: 'Ball',
    station: 'ball',
    description: 'Interactive 32-panel truncated-icosahedron sphere with spin and kick impulse.',
  },
  {
    id: 'trophies',
    index: '06',
    label: 'Trophy Museum',
    shortLabel: 'Museum',
    station: 'trophies',
    description: 'Nine stylized metallic sculptures across International, Club and Individual honours.',
  },
  {
    id: 'jerseys',
    index: '07',
    label: 'Kit Vault',
    shortLabel: 'Kits',
    station: 'jerseys',
    description: 'Four club-accurate photographic vitrines with front/back flip and zoom.',
  },
  {
    id: 'cinema',
    index: '08',
    label: 'Video Theatre',
    shortLabel: 'Theatre',
    station: 'cinema',
    description: 'Stadium jumbotron for silent archive footage or honest photographic exhibition.',
  },
  {
    id: 'gallery',
    index: '09',
    label: 'Spatial Gallery',
    shortLabel: 'Gallery',
    station: 'gallery',
    description: 'Curved exhibition wall displaying verified photographs at true aspect ratios.',
  },
  {
    id: 'timeline',
    index: '10',
    label: 'Career Timeline',
    shortLabel: 'Timeline',
    station: 'timeline',
    description: 'Scroll-driven journey through ten illuminated historical arches (1987–2026).',
  },
  {
    id: 'portals',
    index: '11',
    label: 'Chapter Portals',
    shortLabel: 'Portals',
    station: 'portals',
    description: 'Four illuminated energy gateways linking Argentina, Barcelona, PSG and Inter Miami.',
  },
] as const;

export const STORY_STAGE_ORDER: readonly StoryStageId[] = STORY_STAGES.map((s) => s.id);

export const STAGE_TO_STATION: Record<StoryStageId, StationId> = STORY_STAGES.reduce(
  (acc, item) => {
    acc[item.id] = item.station;
    return acc;
  },
  {} as Record<StoryStageId, StationId>
);

export const STATIONS: readonly StationMeta[] = [
  { id: 'stadium', label: 'Stadium', shortLabel: 'Arena', description: 'Club arena & hero reveal.', shortcut: '1' },
  { id: 'ball', label: 'Football', shortLabel: 'Ball', description: '32-panel interactive sphere.', shortcut: '2' },
  { id: 'trophies', label: 'Trophies', shortLabel: 'Museum', description: 'Trophy rotunda.', shortcut: '3' },
  { id: 'jerseys', label: 'Kits', shortLabel: 'Kits', description: 'Photographic kit vault.', shortcut: '4' },
  { id: 'cinema', label: 'Cinema', shortLabel: 'Theatre', description: 'Stadium video wall.', shortcut: '5' },
  { id: 'gallery', label: 'Gallery', shortLabel: 'Gallery', description: 'Curved photo exhibition.', shortcut: '6' },
  { id: 'timeline', label: 'Timeline', shortLabel: 'Journey', description: '3D career pathway.', shortcut: '7' },
  { id: 'portals', label: 'Portals', shortLabel: 'Worlds', description: '4 club gateways.', shortcut: '8' },
] as const;

const SHARED_EXHIBITION_CAMERAS: Pick<
  WorldConfig['camera'],
  'ball' | 'portals' | 'jerseys' | 'trophies' | 'timeline' | 'gallery' | 'cinema'
> = {
  ball: {
    position: [-1.15, 2.0, 5.1],
    target: [0.35, 1.32, 0],
    fov: 38,
    mobileZoomFactor: 1.35,
    mobileYOffset: 0.25,
  },
  trophies: {
    position: [0.0, 4.35, 16.4],
    target: [0, 1.85, -1.8],
    fov: 44,
    mobileZoomFactor: 1.42,
    mobileYOffset: 1.0,
  },
  jerseys: {
    position: [0.0, 3.05, 13.8],
    target: [0, 2.4, -1.4],
    fov: 42,
    mobileZoomFactor: 1.44,
    mobileYOffset: 0.65,
  },
  cinema: {
    position: [0.0, 4.15, 16.4],
    target: [0, 4.1, -4.5],
    fov: 42,
    mobileZoomFactor: 1.38,
    mobileYOffset: 0.35,
  },
  gallery: {
    position: [0.0, 2.9, 10.6],
    target: [0, 2.5, -6.5],
    fov: 48,
    mobileZoomFactor: 1.34,
    mobileYOffset: 0.25,
  },
  timeline: {
    position: [-0.8, 2.55, 10.8],
    target: [-1.8, 2.1, 4.0],
    fov: 46,
    mobileZoomFactor: 1.28,
    mobileYOffset: 0.4,
  },
  portals: {
    position: [0.0, 3.8, 16.5],
    target: [0, 2.7, -2.5],
    fov: 44,
    mobileZoomFactor: 1.5,
    mobileYOffset: 1.15,
  },
};

export const WORLD_CONFIGS: Record<ChapterId, WorldConfig> = {
  argentina: {
    id: 'argentina',
    route: '/',
    code: 'ARG',
    label: 'Argentina',
    stadiumName: 'Estadio Celeste',
    stadiumSubtitle: 'International Arena · Conceptual 3D Tribute',
    architectureStyle: 'oval-bowl',
    city: 'Buenos Aires / Lusail Spirit',
    era: '2005–2026',
    jerseyNumber: '10',
    ledBannerText: 'ARGENTINA  ·  #10  ·  208 CAPS  ·  126 GOALS  ·  WORLD CHAMPIONS 2022',
    heroImageId: 'arg-hero',
    palette: {
      skyTop: '#103258',
      skyMid: '#3f84b5',
      skyHorizon: '#cfe4f2',
      fog: '#1e466a',
      primary: '#75b3d7',
      secondary: '#f5f2eb',
      accent: '#d9ab4f',
      seatA: '#5ba2cf',
      seatB: '#dceaf3',
      seatC: '#1a4a75',
      pitchDark: '#1a5a32',
      pitchLight: '#267542',
      concrete: '#b8c3ce',
      steel: '#d7e0e6',
      floodlight: '#fff8e2',
      glow: '#92c9e8',
      ledA: '#6eb2dc',
      ledB: '#f2ca74',
      uiSurface: 'rgba(6, 22, 39, 0.76)',
      uiText: '#f7f5ef',
      uiMuted: 'rgba(226, 238, 248, 0.78)',
    },
    sunPosition: [18, 26, -42],
    sunColor: '#fff0c4',
    ambientIntensity: 0.44,
    hemiSky: '#a8d5f0',
    hemiGround: '#1a3b2a',
    hemiIntensity: 0.92,
    keyIntensity: 2.35,
    rimColor: '#f6d483',
    rimIntensity: 1.2,
    fogNear: 50,
    fogFar: 170,
    pitchRoughness: 0.84,
    wetPitch: false,
    camera: {
      stadium: {
        position: [7.6, 4.9, 19.6],
        target: [-0.2, 3.3, -4.5],
        fov: 44,
        mobileZoomFactor: 1.38,
        mobileYOffset: 1.4,
      },
      ...SHARED_EXHIBITION_CAMERAS,
    },
    storyCameras: {
      entrance: { position: [7.6, 4.9, 19.6], target: [-0.2, 3.3, -4.5], fov: 44, mobileZoomFactor: 1.38, mobileYOffset: 1.4 },
      reveal: { position: [-4.6, 3.85, 6.4], target: [-1.4, 4.35, -4.6], fov: 38, mobileZoomFactor: 1.42, mobileYOffset: 0.8 },
      moment: { position: [10.8, 3.2, 11.2], target: [-1.2, 3.4, -4.8], fov: 42, mobileZoomFactor: 1.36, mobileYOffset: 0.9 },
      career: { position: [-18.5, 13.5, 22.0], target: [0.0, 2.2, -5.0], fov: 48, mobileZoomFactor: 1.35, mobileYOffset: 2.2 },
    },
  },

  barcelona: {
    id: 'barcelona',
    route: '/barcelona',
    code: 'BAR',
    label: 'FC Barcelona',
    stadiumName: 'Blaugrana Amphitheatre',
    stadiumSubtitle: 'Camp Nou–Inspired Bowl · Conceptual 3D Tribute',
    architectureStyle: 'grand-cantilever',
    city: 'Barcelona, Catalonia',
    era: '2004–2021',
    jerseyNumber: '10',
    ledBannerText: 'FC BARCELONA  ·  #10  ·  778 MATCHES  ·  672 GOALS  ·  35 OFFICIAL TROPHIES',
    heroImageId: 'bar-hero',
    palette: {
      skyTop: '#060d1f',
      skyMid: '#16274c',
      skyHorizon: '#63263a',
      fog: '#101a34',
      primary: '#194a9c',
      secondary: '#9b1f3b',
      accent: '#e0ad44',
      seatA: '#133a7a',
      seatB: '#8e1b35',
      seatC: '#243554',
      pitchDark: '#164b2a',
      pitchLight: '#21673a',
      concrete: '#828895',
      steel: '#b9c0cc',
      floodlight: '#ffebd0',
      glow: '#e8566c',
      ledA: '#a32140',
      ledB: '#1850a6',
      uiSurface: 'rgba(8, 15, 34, 0.78)',
      uiText: '#f6f2ea',
      uiMuted: 'rgba(232, 224, 218, 0.76)',
    },
    sunPosition: [-22, 20, -40],
    sunColor: '#f7ad73',
    ambientIntensity: 0.36,
    hemiSky: '#6882bf',
    hemiGround: '#1a2030',
    hemiIntensity: 0.74,
    keyIntensity: 2.15,
    rimColor: '#e8566c',
    rimIntensity: 1.5,
    fogNear: 48,
    fogFar: 162,
    pitchRoughness: 0.8,
    wetPitch: false,
    camera: {
      stadium: {
        position: [-9.2, 6.2, 21.6],
        target: [0.4, 3.6, -5.0],
        fov: 45,
        mobileZoomFactor: 1.4,
        mobileYOffset: 1.6,
      },
      ...SHARED_EXHIBITION_CAMERAS,
    },
    storyCameras: {
      entrance: { position: [-9.2, 6.2, 21.6], target: [0.4, 3.6, -5.0], fov: 45, mobileZoomFactor: 1.4, mobileYOffset: 1.6 },
      reveal: { position: [4.2, 3.9, 6.8], target: [-1.4, 4.35, -4.6], fov: 38, mobileZoomFactor: 1.42, mobileYOffset: 0.8 },
      moment: { position: [-14.2, 5.2, 10.6], target: [-1.0, 3.1, -5.0], fov: 44, mobileZoomFactor: 1.38, mobileYOffset: 1.1 },
      career: { position: [20.5, 16.0, 20.5], target: [0.0, 2.5, -4.5], fov: 50, mobileZoomFactor: 1.35, mobileYOffset: 2.2 },
    },
  },

  psg: {
    id: 'psg',
    route: '/psg',
    code: 'PSG',
    label: 'Paris Saint-Germain',
    stadiumName: 'Parc de Lumière',
    stadiumSubtitle: 'Parisian Night Bowl · Conceptual 3D Tribute',
    architectureStyle: 'scalloped-rib',
    city: 'Paris, France',
    era: '2021–2023',
    jerseyNumber: '30',
    ledBannerText: 'PARIS SAINT-GERMAIN  ·  #30  ·  75 MATCHES  ·  32 GOALS  ·  2× LIGUE 1',
    heroImageId: 'psg-marseille',
    palette: {
      skyTop: '#030612',
      skyMid: '#0d1935',
      skyHorizon: '#2f1f3a',
      fog: '#081022',
      primary: '#233b72',
      secondary: '#d1213b',
      accent: '#eef2f8',
      seatA: '#13244b',
      seatB: '#213a70',
      seatC: '#b01e33',
      pitchDark: '#123e26',
      pitchLight: '#1c5735',
      concrete: '#717a8c',
      steel: '#d4dce8',
      floodlight: '#eef4ff',
      glow: '#93a9e8',
      ledA: '#d1213b',
      ledB: '#2b4fa3',
      uiSurface: 'rgba(6, 11, 24, 0.8)',
      uiText: '#f3f5fa',
      uiMuted: 'rgba(209, 218, 236, 0.78)',
    },
    sunPosition: [14, 24, -44],
    sunColor: '#c9d7ff',
    ambientIntensity: 0.34,
    hemiSky: '#6d82b5',
    hemiGround: '#111829',
    hemiIntensity: 0.72,
    keyIntensity: 2.05,
    rimColor: '#e0354d',
    rimIntensity: 1.55,
    fogNear: 42,
    fogFar: 152,
    pitchRoughness: 0.34,
    wetPitch: true,
    camera: {
      stadium: {
        position: [11.2, 4.1, 17.8],
        target: [-0.8, 3.3, -4.5],
        fov: 42,
        mobileZoomFactor: 1.38,
        mobileYOffset: 1.3,
      },
      ...SHARED_EXHIBITION_CAMERAS,
    },
    storyCameras: {
      entrance: { position: [11.2, 4.1, 17.8], target: [-0.8, 3.3, -4.5], fov: 42, mobileZoomFactor: 1.38, mobileYOffset: 1.3 },
      reveal: { position: [2.8, 3.1, 7.6], target: [-1.4, 4.2, -4.6], fov: 36, mobileZoomFactor: 1.4, mobileYOffset: 0.8 },
      moment: { position: [15.5, 2.4, 5.2], target: [-1.0, 3.4, -4.6], fov: 44, mobileZoomFactor: 1.38, mobileYOffset: 1.0 },
      career: { position: [0.0, 14.5, 24.5], target: [0.0, 2.5, -5.0], fov: 48, mobileZoomFactor: 1.35, mobileYOffset: 2.0 },
    },
  },

  'inter-miami': {
    id: 'inter-miami',
    route: '/inter-miami',
    code: 'MIA',
    label: 'Inter Miami CF',
    stadiumName: 'Vice Neon Arena',
    stadiumSubtitle: 'South Florida Twilight Stadium · Conceptual 3D Tribute',
    architectureStyle: 'modular-vice',
    city: 'Fort Lauderdale / Miami',
    era: '2023–Present',
    jerseyNumber: '10',
    ledBannerText: 'INTER MIAMI CF  ·  #10  ·  126 MATCHES  ·  107 GOALS  ·  MLS CUP 2025  ·  3× MLS MVP',
    heroImageId: 'mia-portrait',
    palette: {
      skyTop: '#120a1d',
      skyMid: '#43204a',
      skyHorizon: '#e07a9e',
      fog: '#29162f',
      primary: '#ea6e99',
      secondary: '#121014',
      accent: '#f8d1e0',
      seatA: '#1d1920',
      seatB: '#d95c88',
      seatC: '#2f2732',
      pitchDark: '#165132',
      pitchLight: '#216e43',
      concrete: '#2c2732',
      steel: '#d4cdd4',
      floodlight: '#ffe6f0',
      glow: '#f4a9c4',
      ledA: '#ec6d9a',
      ledB: '#f7dce7',
      uiSurface: 'rgba(18, 11, 20, 0.8)',
      uiText: '#faf5f7',
      uiMuted: 'rgba(240, 214, 224, 0.78)',
    },
    sunPosition: [-24, 15, -44],
    sunColor: '#ff9fc0',
    ambientIntensity: 0.38,
    hemiSky: '#f09ebb',
    hemiGround: '#1a141f',
    hemiIntensity: 0.78,
    keyIntensity: 2.15,
    rimColor: '#f576a3',
    rimIntensity: 1.6,
    fogNear: 46,
    fogFar: 156,
    pitchRoughness: 0.76,
    wetPitch: false,
    camera: {
      stadium: {
        position: [-7.2, 4.6, 18.2],
        target: [0.3, 3.2, -4.0],
        fov: 45,
        mobileZoomFactor: 1.38,
        mobileYOffset: 1.3,
      },
      ...SHARED_EXHIBITION_CAMERAS,
    },
    storyCameras: {
      entrance: { position: [-7.2, 4.6, 18.2], target: [0.3, 3.2, -4.0], fov: 45, mobileZoomFactor: 1.38, mobileYOffset: 1.3 },
      reveal: { position: [-3.2, 3.35, 6.2], target: [-1.4, 4.25, -4.6], fov: 38, mobileZoomFactor: 1.42, mobileYOffset: 0.75 },
      moment: { position: [9.4, 6.8, 13.8], target: [-1.0, 3.2, -4.5], fov: 46, mobileZoomFactor: 1.38, mobileYOffset: 1.1 },
      career: { position: [-21.0, 12.2, 16.5], target: [0.0, 2.0, -4.0], fov: 49, mobileZoomFactor: 1.35, mobileYOffset: 2.0 },
    },
  },
};

export const WORLD_ORDER: readonly ChapterId[] = [
  'argentina',
  'barcelona',
  'psg',
  'inter-miami',
] as const;

export const getWorldConfig = (chapter: ChapterId): WorldConfig => WORLD_CONFIGS[chapter];

/**
 * Four GENUINELY distinct cinematic opening trajectories — one per football world.
 */
export const getChapterIntroSequence = (
  chapter: ChapterId
): Array<{ position: [number, number, number]; target: [number, number, number]; duration: number; fovOffset?: number }> => {
  const finalPose = WORLD_CONFIGS[chapter].camera.stadium;

  if (chapter === 'barcelona') {
    // High Camp Nou rim plunge — soaring diagonal amphitheatre reveal
    return [
      { position: [-27.0, 21.5, 25.5], target: [2.0, 3.0, -6.0], duration: 0, fovOffset: 10 },
      { position: [-18.5, 13.0, 15.0], target: [0.0, 4.0, -6.0], duration: 1.45, fovOffset: 6 },
      { position: [-11.5, 3.8, 10.5], target: [-1.2, 4.2, -4.6], duration: 1.4, fovOffset: 2 },
      { position: finalPose.position, target: finalPose.target, duration: 1.5, fovOffset: 0 },
    ];
  }

  if (chapter === 'psg') {
    // Low rain-slicked corner-flag skim under crimson scalloped fins
    return [
      { position: [22.0, 1.8, 22.5], target: [-4.0, 3.5, -6.0], duration: 0, fovOffset: 6 },
      { position: [19.5, 2.5, 11.0], target: [-1.0, 3.6, -4.6], duration: 1.45, fovOffset: 2 },
      { position: [14.0, 5.2, 13.5], target: [-1.2, 3.8, -4.6], duration: 1.35, fovOffset: 2 },
      { position: finalPose.position, target: finalPose.target, duration: 1.45, fovOffset: 0 },
    ];
  }

  if (chapter === 'inter-miami') {
    // Dramatic aerial twilight sweep from the opposite flank across neon pink canopies
    return [
      { position: [18.5, 14.5, 28.0], target: [-2.0, 3.0, -4.0], duration: 0, fovOffset: 10 },
      { position: [4.0, 11.5, 24.5], target: [-1.0, 3.5, -4.5], duration: 1.45, fovOffset: 5 },
      { position: [-13.0, 6.2, 19.5], target: [0.0, 3.6, -4.5], duration: 1.4, fovOffset: 2 },
      { position: finalPose.position, target: finalPose.target, duration: 1.45, fovOffset: 0 },
    ];
  }

  // Argentina default: Dramatic concrete tunnel mouth emergence into sunlit bowl
  return [
    { position: [0.0, 2.35, 36.8], target: [0.0, 2.8, -6.0], duration: 0, fovOffset: 5 },
    { position: [2.2, 4.9, 27.6], target: [0.0, 4.4, -10.0], duration: 1.45, fovOffset: 3 },
    { position: [12.8, 9.6, 19.2], target: [0.0, 3.2, -5.5], duration: 1.5, fovOffset: 2 },
    { position: finalPose.position, target: finalPose.target, duration: 1.6, fovOffset: 0 },
  ];
};
