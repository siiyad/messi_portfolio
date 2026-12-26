import type { ChapterId } from '../data/media/images';
import type { JerseyExhibit, TimelineStop, TrophyExhibit } from './types';

/**
 * Curated 3D trophy exhibition — 9 stylized procedural metallic sculptures
 * organized into International (4), Club (3) and Individual (2).
 * Explicitly disclosed as conceptual procedural representations — NOT official
 * FIFA/UEFA/CONMEBOL/MLS licensed CAD scans.
 */
export const TROPHY_EXHIBITS: readonly TrophyExhibit[] = [
  {
    id: 'world-cup',
    kind: 'world-cup',
    name: 'FIFA World Cup',
    category: 'international',
    chapter: 'argentina',
    countLabel: '×1',
    years: '2022',
    competition: 'FIFA World Cup · Qatar',
    summary:
      'Captained Argentina past France on penalties after a 3–3 final in Lusail (18 Dec 2022). Two-time Golden Ball winner (2014, 2022).',
    verifiedSource: 'https://www.fifa.com/en/tournaments/mens/worldcup/qatar2022',
    metalColor: '#d9b14e',
    metalAccent: '#256b4d',
    metalness: 0.92,
    roughness: 0.22,
    angle: -1.16,
    radius: 7.4,
  },
  {
    id: 'copa-america',
    kind: 'copa-america',
    name: 'Copa América',
    category: 'international',
    chapter: 'argentina',
    countLabel: '×2',
    years: '2021 · 2024',
    competition: 'CONMEBOL Copa América',
    summary:
      'Ended Argentina’s 28-year senior trophy drought at the Maracanã in 2021, then defended the crown in the United States in 2024.',
    verifiedSource: 'https://www.conmebol.com/',
    metalColor: '#cfd5dc',
    metalAccent: '#6b4d32',
    metalness: 0.94,
    roughness: 0.18,
    angle: -0.87,
    radius: 7.4,
  },
  {
    id: 'finalissima',
    kind: 'finalissima',
    name: 'Finalissima',
    category: 'international',
    chapter: 'argentina',
    countLabel: '×1',
    years: '2022',
    competition: 'CONMEBOL–UEFA Cup of Champions · Wembley',
    summary:
      'Player of the Match in Argentina’s 3–0 victory over European champions Italy at Wembley Stadium (1 June 2022).',
    verifiedSource: 'https://www.uefa.com/',
    metalColor: '#e0e6ec',
    metalAccent: '#3f7fae',
    metalness: 0.94,
    roughness: 0.19,
    angle: -0.58,
    radius: 7.4,
  },
  {
    id: 'olympic-gold',
    kind: 'olympic-gold',
    name: 'Olympic Gold',
    category: 'international',
    chapter: 'argentina',
    countLabel: '×1',
    years: '2008',
    competition: 'Beijing Olympic Games · U-23',
    summary:
      'Won Olympic football gold with Argentina in Beijing (23 August 2008), assisting Ángel Di María’s winner in the final against Nigeria.',
    verifiedSource: 'https://www.olympics.com/',
    metalColor: '#e2bd56',
    metalAccent: '#75b3d7',
    metalness: 0.95,
    roughness: 0.2,
    angle: -0.29,
    radius: 7.4,
  },
  {
    id: 'champions-league',
    kind: 'champions-league',
    name: 'UEFA Champions League',
    category: 'club',
    chapter: 'barcelona',
    countLabel: '×4',
    years: '2006 · 2009 · 2011 · 2015',
    competition: 'UEFA Champions League · FC Barcelona',
    summary:
      'Four European Cups across two golden eras at Barcelona, scoring in the 2009 (Rome) and 2011 (Wembley) finals.',
    verifiedSource: 'https://www.uefa.com/uefachampionsleague/',
    metalColor: '#d9dfe6',
    metalAccent: '#8e96a1',
    metalness: 0.95,
    roughness: 0.16,
    angle: 0.0,
    radius: 7.4,
  },
  {
    id: 'la-liga',
    kind: 'la-liga',
    name: 'La Liga',
    category: 'club',
    chapter: 'barcelona',
    countLabel: '×10',
    years: '2004–05 to 2018–19',
    competition: 'Spanish First Division · FC Barcelona',
    summary:
      'Ten Spanish league championships over seventeen first-team seasons, including an all-time record 474 La Liga goals.',
    verifiedSource: 'https://www.fcbarcelona.com/',
    metalColor: '#cbd2d9',
    metalAccent: '#14418a',
    metalness: 0.92,
    roughness: 0.2,
    angle: 0.29,
    radius: 7.4,
  },
  {
    id: 'mls-cup',
    kind: 'mls-cup',
    name: 'MLS Cup',
    category: 'club',
    chapter: 'inter-miami',
    countLabel: '×1',
    years: '2025',
    competition: 'Major League Soccer · Inter Miami CF',
    summary:
      'Two assists and MLS Cup MVP honours in Inter Miami’s 3–1 final triumph over Vancouver Whitecaps (6 Dec 2025).',
    verifiedSource: 'https://www.mlssoccer.com/',
    metalColor: '#d8dee6',
    metalAccent: '#e56c96',
    metalness: 0.94,
    roughness: 0.19,
    angle: 0.58,
    radius: 7.4,
  },
  {
    id: 'ballon-dor',
    kind: 'ballon-dor',
    name: 'Ballon d’Or',
    category: 'individual',
    chapter: 'all',
    countLabel: '×8',
    years: '2009–2012 · 2015 · 2019 · 2021 · 2023',
    competition: 'France Football · Individual Honour',
    summary:
      'All-time record eight Ballons d’Or spanning three clubs (Barcelona, PSG, Inter Miami) and a World Cup triumph.',
    verifiedSource: 'https://www.francefootball.fr/',
    metalColor: '#e2ba52',
    metalAccent: '#524938',
    metalness: 0.94,
    roughness: 0.2,
    angle: 0.87,
    radius: 7.4,
  },
  {
    id: 'golden-shoe',
    kind: 'golden-shoe',
    name: 'European Golden Shoe',
    category: 'individual',
    chapter: 'all',
    countLabel: '×6',
    years: '2010 · 2012 · 2013 · 2017 · 2018 · 2019',
    competition: 'ESM · Europe’s Top League Scorer',
    summary:
      'Record six European Golden Shoes, highlighted by 50 La Liga goals in 2011–12 (91 official goals in calendar year 2012).',
    verifiedSource: 'https://en.wikipedia.org/wiki/European_Golden_Shoe',
    metalColor: '#dca941',
    metalAccent: '#232328',
    metalness: 0.95,
    roughness: 0.18,
    angle: 1.16,
    radius: 7.4,
  },
];

/**
 * Verified photographic jersey exhibition vitrines.
 * Uses real inspected club photography rather than unverified 3D garment meshes.
 */
export const JERSEY_EXHIBITS: readonly JerseyExhibit[] = [
  {
    id: 'kit-argentina',
    chapter: 'argentina',
    club: 'Argentina National Team',
    seasonNote: 'Albiceleste home colours · 2005–2026',
    number: '10',
    primaryImageId: 'arg-hero',
    secondaryImageId: 'arg-portrait',
    primaryCaption: 'Front view — Argentina #10 home shirt (project archive).',
    secondaryCaption: 'Matchday raised-arms framing — sky blue and white stripes.',
    colors: ['#75b3d7', '#f6f3ed', '#d6a64c'],
    presentationNote:
      'Photographic exhibition vitrine — verified imagery mounted on a rotating display blade (not an official 3D cloth scan).',
    verifiedSource: 'https://www.afa.com.ar/',
  },
  {
    id: 'kit-barcelona',
    chapter: 'barcelona',
    club: 'FC Barcelona',
    seasonNote: 'Blaugrana #10 era · 2004–2021',
    number: '10',
    primaryImageId: 'bar-hero',
    secondaryImageId: 'bar-shirt',
    primaryCaption: 'Front view — Barcelona home kit with ball at feet.',
    secondaryCaption: 'Back view — No. 10 held up at Camp Nou.',
    colors: ['#14418a', '#8e1e36', '#d8a642'],
    presentationNote:
      'Photographic exhibition vitrine showing front action kit and back #10 display from verified Barcelona imagery.',
    verifiedSource: 'https://www.fcbarcelona.com/',
  },
  {
    id: 'kit-psg',
    chapter: 'psg',
    club: 'Paris Saint-Germain',
    seasonNote: 'No. 30 Paris chapter · 2021–2023',
    number: '30',
    primaryImageId: 'psg-portrait',
    secondaryImageId: 'psg-full',
    primaryCaption: 'Front view — PSG home shirt (#30), Bigmatbasket CC BY-SA 4.0.',
    secondaryCaption: 'Full kit stance on the pitch, Bigmatbasket CC BY-SA 4.0.',
    colors: ['#162850', '#c82038', '#f2f5fa'],
    presentationNote:
      'Photographic exhibition vitrine displaying verified Wikimedia Commons PSG photography (zero wrong-club photos).',
    verifiedSource: 'https://commons.wikimedia.org/wiki/File:Lionel_Messi_PSG_(cropped).jpg',
  },
  {
    id: 'kit-miami',
    chapter: 'inter-miami',
    club: 'Inter Miami CF',
    seasonNote: 'Pink home & white away · 2025 season',
    number: '10',
    primaryImageId: 'mia-portrait',
    secondaryImageId: 'mia-ten',
    primaryCaption: 'Front view — Inter Miami pink home shirt, Bryan Berlin CC BY-SA 4.0.',
    secondaryCaption: 'Back view — Pink No. 10 shirt, 9 July 2025, Bryan Berlin CC BY-SA 4.0.',
    colors: ['#e56c96', '#151218', '#faf5f7'],
    presentationNote:
      'Photographic exhibition vitrine built from verified 2025 Inter Miami away-day photography.',
    verifiedSource: 'https://commons.wikimedia.org/wiki/File:Lionel_Messi_NE_Revolution_Inter_Miami_7.9.25-143.jpg',
  },
];

/**
 * 10 curated chronological stops across Messi’s career.
 * Every stop uses a DISTINCT verified imageId — zero recycled photos across stops.
 */
export const TIMELINE_STOPS: readonly TimelineStop[] = [
  {
    id: 'tl-1987',
    year: '1987',
    title: 'Rosario Beginnings',
    location: 'Rosario, Argentina',
    chapter: 'argentina',
    category: 'origin',
    summary:
      'Born 24 June 1987. Early years at Grandoli and Newell’s Old Boys before moving to Catalonia in 2000.',
    imageId: 'arg-buenos-aires',
    statHighlight: 'Age 13 move',
  },
  {
    id: 'tl-2004',
    year: '2004',
    title: 'Barcelona First Team',
    location: 'Barcelona, Spain',
    chapter: 'barcelona',
    category: 'debut',
    summary:
      'Official senior debut at seventeen. First senior goal arrives in May 2005 against Albacete.',
    imageId: 'bar-camp-nou-1',
    statHighlight: 'No. 30 → No. 10',
  },
  {
    id: 'tl-2009',
    year: '2009',
    title: 'First Treble & Ballon d’Or',
    location: 'Rome / Barcelona',
    chapter: 'barcelona',
    category: 'trophy',
    summary:
      'La Liga, Copa del Rey and Champions League in one season, followed by the first of four straight Ballons d’Or.',
    imageId: 'bar-camp-nou-3',
    statHighlight: 'UCL ×4 era',
  },
  {
    id: 'tl-2012',
    year: '2012',
    title: '91 Goals in a Calendar Year',
    location: 'Camp Nou / Worldwide',
    chapter: 'barcelona',
    category: 'record',
    summary:
      'Scored 91 official club and country goals in 2012, setting a single-year benchmark in top-flight football.',
    imageId: 'bar-camp-nou-7',
    statHighlight: '91 goals',
  },
  {
    id: 'tl-2021-arg',
    year: '2021',
    title: 'Copa América at Maracanã',
    location: 'Rio de Janeiro, Brazil',
    chapter: 'argentina',
    category: 'trophy',
    summary:
      'Argentina beat Brazil 1–0 to lift a first senior trophy in 28 years.',
    imageId: 'arg-celebrate',
    statHighlight: 'First senior title',
  },
  {
    id: 'tl-2021-psg',
    year: '2021',
    title: 'Paris Chapter Opens',
    location: 'Paris, France',
    chapter: 'psg',
    category: 'move',
    summary:
      'Joins Paris Saint-Germain in August 2021 wearing #30. Two Ligue 1 titles and 75 appearances follow.',
    imageId: 'psg-trio',
    statHighlight: '75 apps · 32 goals',
  },
  {
    id: 'tl-2022',
    year: '2022',
    title: 'World Champions in Qatar',
    location: 'Lusail, Qatar',
    chapter: 'argentina',
    category: 'trophy',
    summary:
      'Captains Argentina past France on penalties after a 3–3 final, winning his second World Cup Golden Ball.',
    imageId: 'arg-lift',
    statHighlight: '18 Dec 2022',
  },
  {
    id: 'tl-2023',
    year: '2023',
    title: 'Miami & Leagues Cup',
    location: 'Fort Lauderdale, USA',
    chapter: 'inter-miami',
    category: 'move',
    summary:
      'Signs for Inter Miami in July 2023 and delivers the club’s first major trophy in his opening month.',
    imageId: 'mia-away',
    statHighlight: '9 goals in 6',
  },
  {
    id: 'tl-2025',
    year: '2025',
    title: 'MLS Cup & Back-to-Back MVP',
    location: 'Miami / MLS',
    chapter: 'inter-miami',
    category: 'trophy',
    summary:
      '2025 MLS Golden Boot (29G, 19A), 3–1 MLS Cup win, and consecutive MLS MVP honours.',
    imageId: 'mia-wave',
    statHighlight: '29G · 19A (2025)',
  },
  {
    id: 'tl-2026',
    year: '2026',
    title: 'Buenos Aires Farewell & 3rd MVP',
    location: 'Buenos Aires / Miami',
    chapter: 'argentina',
    category: 'farewell',
    summary:
      'Final Argentina appearance vs Benin on 6 Oct 2026 (208 caps, 126 goals) plus a historic third consecutive MLS MVP (26G, 17A) and Campeones Cup.',
    imageId: 'arg-mexico',
    statHighlight: '208 caps · 126 goals',
  },
];

/**
 * Spatial Photo Gallery image lists — strictly unique per chapter where archive allows.
 * PSG holds 4 verified CC BY-SA 4.0 frames; never padded with wrong-club images.
 */
export const SPATIAL_GALLERY_IDS: Record<ChapterId, string[]> = {
  argentina: [
    'arg-lift',
    'arg-celebrate',
    'arg-mexico',
    'arg-buenos-aires',
    'arg-ballon',
    'arg-gala',
    'arg-poland',
  ],
  barcelona: [
    'bar-shirt',
    'bar-camp-nou-1',
    'bar-camp-nou-2',
    'bar-camp-nou-4',
    'bar-camp-nou-6',
    'bar-camp-nou-8',
  ],
  psg: ['psg-portrait', 'psg-full', 'psg-trio', 'psg-marseille'],
  'inter-miami': [
    'mia-pre',
    'mia-away',
    'mia-ten',
    'mia-stand',
    'mia-ball',
    'mia-wave',
    'mia-crest',
  ],
};

export const EXTRA_HONOURS_BREAKDOWN = {
  international: [
    'FIFA World Cup ×1 (2022)',
    'CONMEBOL Copa América ×2 (2021, 2024)',
    'Finalissima ×1 (2022)',
    'Olympic Gold Medal ×1 (2008)',
    'FIFA World Youth Championship ×1 (2005)',
  ],
  club: [
    'FC Barcelona: 35 official trophies (34 matchday; 10 La Liga, 4 UCL, 7 Copa del Rey, 8 Supercopa incl. 2005 squad, 3 UEFA Super Cup, 3 Club World Cup)',
    'Paris Saint-Germain: 3 trophies (2 Ligue 1, 1 Trophée des Champions)',
    'Inter Miami CF: 4 trophies (Leagues Cup 2023, Supporters’ Shield 2024, MLS Cup 2025, Campeones Cup 2026)',
  ],
  individual: [
    'Ballon d’Or ×8 (2009, 2010, 2011, 2012, 2015, 2019, 2021, 2023)',
    'European Golden Shoe ×6 (2010, 2012, 2013, 2017, 2018, 2019)',
    'FIFA World Cup Golden Ball ×2 (2014, 2022)',
    'Landon Donovan MLS MVP ×3 (2024, 2025, 2026)',
    'MLS Golden Boot ×2 (2025, 2026)',
  ],
} as const;
