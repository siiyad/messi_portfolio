/**
 * Canonical image manifest — Messi Legacy V2.
 *
 * Only photographs that were visually inspected, matched to the correct
 * chapter, and carry a recorded source are listed here. Assets with an
 * unrecorded licence, an ambiguous subject, or the wrong club are deliberately
 * absent (see research/quarantine.md).
 *
 * `width` and `height` are the intrinsic pixel dimensions of the file on disk,
 * so every <img> can reserve layout space and avoid cumulative layout shift.
 */

import { publicAsset } from '@/src/lib/assets';

export const CHAPTER_IDS = ['argentina', 'barcelona', 'psg', 'inter-miami'] as const;
export type ChapterId = (typeof CHAPTER_IDS)[number];

export type ImageKind =
  | 'hero'
  | 'portrait'
  | 'match'
  | 'supporters'
  | 'detail'
  | 'farewell';

export type ImageCredit =
  | {
      kind: 'commons';
      author: string;
      license: 'CC BY 2.0' | 'CC BY 4.0' | 'CC BY-SA 2.5' | 'CC BY-SA 4.0' | 'CC BY 3.0';
      sourceUrl: string;
    }
  | {
      kind: 'project';
      author: string;
      license: 'Project archive';
      sourceUrl: string;
      note: string;
    };

export interface ImageAsset {
  id: string;
  chapter: ChapterId;
  src: string;
  width: number;
  height: number;
  bytes: number;
  sha256Prefix: string; // first 12 hex characters
  alt: string;
  caption: string;
  year?: number;
  kind: ImageKind;
  credit: ImageCredit;
}

const project = (sourceUrl: string): ImageCredit => ({
  kind: 'project',
  author: 'Original project archive',
  license: 'Project archive',
  sourceUrl,
  note:
    'Rights status recorded as project media in the original archive. ' +
    'Attribution details are incomplete; contact the site owner before commercial reuse.',
});

export const IMAGES: readonly ImageAsset[] = [
  // ---------------------------------------------------------------- Argentina
  {
    id: 'arg-hero',
    chapter: 'argentina',
    src: publicAsset('media/argentina-hero.webp'),
    width: 736,
    height: 1198,
    bytes: 60324,
    sha256Prefix: '255ec837a8ab',
    alt: 'Lionel Messi with his arms folded, wearing the Argentina No. 10 shirt.',
    caption: 'The No. 10 in Argentina colours.',
    kind: 'hero',
    credit: project('https://pub-e7569c5a864248bbbb54a97b92d506f2.r2.dev/44.jpeg'),
  },
  {
    id: 'arg-lift',
    chapter: 'argentina',
    src: publicAsset('media/arg-02.webp'),
    width: 736,
    height: 1436,
    bytes: 130782,
    sha256Prefix: '2a91e0f04b90',
    alt: 'Lionel Messi lifts the FIFA World Cup trophy above a crowd of Argentina players.',
    caption: 'The World Cup, finally. Qatar, 2022.',
    year: 2022,
    kind: 'match',
    credit: project('https://pub-e7569c5a864248bbbb54a97b92d506f2.r2.dev/world.jpeg'),
  },
  {
    id: 'arg-celebrate',
    chapter: 'argentina',
    src: publicAsset('media/arg-03.webp'),
    width: 736,
    height: 1308,
    bytes: 122868,
    sha256Prefix: '834d1b91cd1a',
    alt: 'Lionel Messi runs towards Argentina supporters with his arms outstretched.',
    caption: 'Running towards the Argentina support.',
    kind: 'match',
    credit: project('https://pub-e7569c5a864248bbbb54a97b92d506f2.r2.dev/download%20(1).jpeg'),
  },
  {
    id: 'arg-portrait',
    chapter: 'argentina',
    src: publicAsset('media/arg-01.webp'),
    width: 736,
    height: 1308,
    bytes: 108602,
    sha256Prefix: '8520df5a760d',
    alt: 'Lionel Messi in the Argentina shirt with both arms raised.',
    caption: 'A career spent in sky blue and white.',
    kind: 'portrait',
    credit: project('https://pub-e7569c5a864248bbbb54a97b92d506f2.r2.dev/Lionel%20Messi.jpeg'),
  },
  {
    id: 'arg-farewell-graphic',
    chapter: 'argentina',
    src: publicAsset('media/arg-04.webp'),
    width: 735,
    height: 1308,
    bytes: 39854,
    sha256Prefix: '438c0a0cf3f1',
    alt: 'A farewell graphic reading “Thank you, Lionel Messi” with a No. 10 shirt walking through a guard of honour.',
    caption: 'A supporter-made farewell to the No. 10.',
    kind: 'farewell',
    credit: project('https://pub-e7569c5a864248bbbb54a97b92d506f2.r2.dev/download%20(2).jpeg'),
  },
  {
    id: 'arg-ballon',
    chapter: 'argentina',
    src: publicAsset('media/arg-05.webp'),
    width: 571,
    height: 1016,
    bytes: 150496,
    sha256Prefix: 'b6fa0bcb4d56',
    alt: 'Lionel Messi in a suit holding a golden football trophy.',
    caption: 'The golden ball, up close.',
    kind: 'portrait',
    credit: project('https://pub-e7569c5a864248bbbb54a97b92d506f2.r2.dev/eithf.jpeg'),
  },
  {
    id: 'arg-gala',
    chapter: 'argentina',
    src: publicAsset('media/arg-06.webp'),
    width: 736,
    height: 920,
    bytes: 65578,
    sha256Prefix: 'e8ecfd0756ef',
    alt: 'Lionel Messi in a dinner suit holding the Ballon d’Or.',
    caption: 'An evening among the greats.',
    kind: 'portrait',
    credit: project('https://pub-e7569c5a864248bbbb54a97b92d506f2.r2.dev/ball.jpeg'),
  },
  {
    id: 'arg-squad-farewell',
    chapter: 'argentina',
    src: publicAsset('media/arg-07.webp'),
    width: 735,
    height: 920,
    bytes: 62092,
    sha256Prefix: '92cc7f461577',
    alt: 'A farewell graphic with the Argentina squad and the words “Thank you, Lionel Messi”.',
    caption: 'The squad’s farewell.',
    kind: 'farewell',
    credit: project('https://pub-e7569c5a864248bbbb54a97b92d506f2.r2.dev/33.jpeg'),
  },
  {
    id: 'arg-mexico',
    chapter: 'argentina',
    src: publicAsset('media/arg-08.webp'),
    width: 800,
    height: 530,
    bytes: 120776,
    sha256Prefix: 'a9863f95928b',
    alt: 'Argentina supporters fill the stands while Lionel Messi celebrates on the pitch.',
    caption: 'Argentina v Mexico, Qatar 2022.',
    year: 2022,
    kind: 'supporters',
    credit: {
      kind: 'commons',
      author: 'Hossein Zohrevand',
      license: 'CC BY 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Argentina_vs_mexico_messi_celebra_con_tribuna.jpg',
    },
  },
  {
    id: 'arg-buenos-aires',
    chapter: 'argentina',
    src: publicAsset('media/arg-09.webp'),
    width: 1400,
    height: 938,
    bytes: 147750,
    sha256Prefix: 'ed31971d4221',
    alt: 'Supporters wearing Argentina shirts gather in Buenos Aires.',
    caption: 'Buenos Aires in sky blue and white.',
    kind: 'supporters',
    credit: {
      kind: 'commons',
      author: 'Beatrice Murch',
      license: 'CC BY 2.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Messi_-_culo_grande_(4759319694).jpg',
    },
  },
  {
    id: 'arg-poland',
    chapter: 'argentina',
    src: publicAsset('media/arg-10.webp'),
    width: 700,
    height: 468,
    bytes: 38222,
    sha256Prefix: '8d6b2979a914',
    alt: 'A crowd watches Argentina play Poland on a large outdoor screen.',
    caption: 'Watching Argentina v Poland together.',
    year: 2022,
    kind: 'supporters',
    credit: {
      kind: 'commons',
      author: 'GCBA',
      license: 'CC BY-SA 2.5',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Partido_Argentina-Polonia.jpg',
    },
  },

  // ---------------------------------------------------------------- Barcelona
  {
    id: 'bar-hero',
    chapter: 'barcelona',
    src: publicAsset('media/barcelona-hero.webp'),
    width: 736,
    height: 1308,
    bytes: 90748,
    sha256Prefix: '18290bdf5aac',
    alt: 'Lionel Messi with the ball at his feet in the Barcelona home kit.',
    caption: 'Barcelona, the ball, and the No. 10.',
    kind: 'hero',
    credit: project('https://pub-e7569c5a864248bbbb54a97b92d506f2.r2.dev/de3.jpeg'),
  },
  {
    id: 'bar-shirt',
    chapter: 'barcelona',
    src: publicAsset('media/bar-01.webp'),
    width: 676,
    height: 1200,
    bytes: 70536,
    sha256Prefix: '81a22438e5f5',
    alt: 'Lionel Messi holds up his Barcelona No. 10 shirt at Camp Nou.',
    caption: 'The No. 10 shirt, held up.',
    kind: 'detail',
    credit: project('https://pub-e7569c5a864248bbbb54a97b92d506f2.r2.dev/bar.jpeg'),
  },
  {
    id: 'bar-camp-nou-1',
    chapter: 'barcelona',
    src: publicAsset('media/bar-05.webp'),
    width: 1400,
    height: 934,
    bytes: 246368,
    sha256Prefix: 'be96681192d3',
    alt: 'Lionel Messi stands in the Barcelona half during a La Liga match at Camp Nou.',
    caption: 'A La Liga match at Camp Nou.',
    kind: 'match',
    credit: {
      kind: 'commons',
      author: 'Ank Kumar',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Lionel_Messi_in_a_La_Liga_match_at_Camp_Nou,_Barcelona_(Ank_Kumar,_Infosys_Limited)_01.jpg',
    },
  },
  {
    id: 'bar-camp-nou-2',
    chapter: 'barcelona',
    src: publicAsset('media/bar-06.webp'),
    width: 1400,
    height: 934,
    bytes: 188050,
    sha256Prefix: '188c328f8451',
    alt: 'Lionel Messi moves with the ball at Camp Nou as the crowd watches.',
    caption: 'On the ball at Camp Nou.',
    kind: 'match',
    credit: {
      kind: 'commons',
      author: 'Ank Kumar',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Lionel_Messi_in_a_La_Liga_match_at_Camp_Nou,_Barcelona_(Ank_Kumar,_Infosys_Limited)_02.jpg',
    },
  },
  {
    id: 'bar-camp-nou-3',
    chapter: 'barcelona',
    src: publicAsset('media/bar-07.webp'),
    width: 1400,
    height: 934,
    bytes: 241998,
    sha256Prefix: 'd35ee7e9e323',
    alt: 'A wide view of a La Liga match at Camp Nou with the scoreboard reading 2–0.',
    caption: 'Camp Nou, under the scoreboard.',
    kind: 'match',
    credit: {
      kind: 'commons',
      author: 'Ank Kumar',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Lionel_Messi_in_a_La_Liga_match_at_Camp_Nou,_Barcelona_(Ank_Kumar,_Infosys_Limited)_05.jpg',
    },
  },
  {
    id: 'bar-camp-nou-4',
    chapter: 'barcelona',
    src: publicAsset('media/bar-08.webp'),
    width: 1400,
    height: 934,
    bytes: 247760,
    sha256Prefix: '770dac2e7e0e',
    alt: 'Lionel Messi drives forward in the Barcelona kit at Camp Nou.',
    caption: 'The No. 10 drives forward.',
    kind: 'match',
    credit: {
      kind: 'commons',
      author: 'Ank Kumar',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Lionel_Messi_in_a_La_Liga_match_at_Camp_Nou,_Barcelona_(Ank_Kumar,_Infosys_Limited)_07.jpg',
    },
  },
  {
    id: 'bar-camp-nou-5',
    chapter: 'barcelona',
    src: publicAsset('media/bar-09.webp'),
    width: 1400,
    height: 934,
    bytes: 257638,
    sha256Prefix: '7ad7290aa17b',
    alt: 'Lionel Messi stands between the lines during a Barcelona match at Camp Nou.',
    caption: 'Between the lines at Camp Nou.',
    kind: 'match',
    credit: {
      kind: 'commons',
      author: 'Ank Kumar',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Lionel_Messi_in_a_La_Liga_match_at_Camp_Nou,_Barcelona_(Ank_Kumar,_Infosys_Limited)_09.jpg',
    },
  },
  {
    id: 'bar-camp-nou-6',
    chapter: 'barcelona',
    src: publicAsset('media/bar-10.webp'),
    width: 1400,
    height: 934,
    bytes: 204644,
    sha256Prefix: '9e7f56f65f68',
    alt: 'Lionel Messi walks across the Camp Nou pitch during a match.',
    caption: 'A walk across the Camp Nou pitch.',
    kind: 'match',
    credit: {
      kind: 'commons',
      author: 'Ank Kumar',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Lionel_Messi_in_a_La_Liga_match_at_Camp_Nou,_Barcelona_(Ank_Kumar,_Infosys_Limited)_10.jpg',
    },
  },
  {
    id: 'bar-camp-nou-7',
    chapter: 'barcelona',
    src: publicAsset('media/bar-11.webp'),
    width: 1400,
    height: 934,
    bytes: 215550,
    sha256Prefix: '50a561e654ff',
    alt: 'A view from behind Lionel Messi in the No. 10 shirt at Camp Nou.',
    caption: 'The No. 10, from the stands.',
    kind: 'match',
    credit: {
      kind: 'commons',
      author: 'Ank Kumar',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Lionel_Messi_in_a_La_Liga_match_at_Camp_Nou,_Barcelona_(Ank_Kumar,_Infosys_Limited)_11.jpg',
    },
  },
  {
    id: 'bar-camp-nou-8',
    chapter: 'barcelona',
    src: publicAsset('media/bar-12.webp'),
    width: 1400,
    height: 934,
    bytes: 311206,
    sha256Prefix: 'd9533b7320a6',
    alt: 'Lionel Messi controls the ball at his feet at Camp Nou.',
    caption: 'One touch at Camp Nou.',
    kind: 'match',
    credit: {
      kind: 'commons',
      author: 'Ank Kumar',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Lionel_Messi_in_a_La_Liga_match_at_Camp_Nou,_Barcelona_(Ank_Kumar,_Infosys_Limited)_12.jpg',
    },
  },

  // ---------------------------------------------------------------------- PSG
  {
    id: 'psg-portrait',
    chapter: 'psg',
    src: publicAsset('media/psg-01.webp'),
    width: 863,
    height: 1200,
    bytes: 111602,
    sha256Prefix: '6f28a1566f5f',
    alt: 'Lionel Messi with his arms folded in the Paris Saint-Germain home shirt.',
    caption: 'The Paris chapter begins.',
    kind: 'portrait',
    credit: {
      kind: 'commons',
      author: 'Bigmatbasket',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lionel_Messi_PSG_(cropped).jpg',
    },
  },
  {
    id: 'psg-full',
    chapter: 'psg',
    src: publicAsset('media/psg-02.webp'),
    width: 1188,
    height: 2448,
    bytes: 331858,
    sha256Prefix: 'e7708d71b949',
    alt: 'Lionel Messi stands on the pitch in the full Paris Saint-Germain kit.',
    caption: 'The No. 30 in Paris.',
    kind: 'portrait',
    credit: {
      kind: 'commons',
      author: 'Bigmatbasket',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lionel_Messi_PSG.jpg',
    },
  },
  {
    id: 'psg-trio',
    chapter: 'psg',
    src: publicAsset('media/psg-03.webp'),
    width: 1400,
    height: 1180,
    bytes: 284486,
    sha256Prefix: '59d6b491c48a',
    alt: 'Kylian Mbappé, Lionel Messi and Neymar stand together in Paris Saint-Germain kit.',
    caption: 'Mbappé, Messi and Neymar, Paris, 2021.',
    year: 2021,
    kind: 'match',
    credit: {
      kind: 'commons',
      author: 'Bigmatbasket',
      license: 'CC BY-SA 4.0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mbappe_Messi_Neymar.jpg',
    },
  },
  {
    id: 'psg-marseille',
    chapter: 'psg',
    src: publicAsset('media/psg-04.webp'),
    width: 876,
    height: 1122,
    bytes: 61872,
    sha256Prefix: 'e471af37721d',
    alt: 'Lionel Messi in the Paris Saint-Germain kit during a match against Marseille.',
    caption: 'PSG v Marseille, October 2021.',
    year: 2021,
    kind: 'match',
    credit: {
      kind: 'commons',
      author: 'Bigmatbasket',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Lionel_Messi_-_PSG_v_OM_-_24_October_2021.jpg',
    },
  },

  // -------------------------------------------------------------- Inter Miami
  ...([
    [
      'mia-pre',
      'mia-01.webp',
      1280,
      1920,
      421488,
      'Messi walks out in the Inter Miami warm-up kit before a match in New England.',
      'Before kick-off in New England, July 2025.',
      'c0898d3c5605',
      'Lionel_Messi_NE_Revolution_Inter_Miami_7.9.25-021.jpg',
    ],
    [
      'mia-away',
      'mia-02.webp',
      1280,
      1920,
      384330,
      'Lionel Messi dribbles the ball in Inter Miami’s white away kit.',
      'The away kit, on the ball.',
      'c9cf3892e145',
      'Lionel_Messi_NE_Revolution_Inter_Miami_7.9.25-026.jpg',
    ],
    [
      'mia-ten',
      'mia-03.webp',
      1400,
      934,
      81516,
      'Lionel Messi stands with his back to the camera in the pink No. 10 shirt.',
      'The No. 10 in pink.',
      '969ded474f83',
      'Lionel_Messi_NE_Revolution_Inter_Miami_7.9.25-143.jpg',
    ],
    [
      'mia-stand',
      'mia-04.webp',
      1280,
      1920,
      405670,
      'Lionel Messi stands in the pink Inter Miami kit during a 2025 match.',
      'A 2025 matchday in pink.',
      'ca0315fd6001',
      'Lionel_Messi_NE_Revolution_Inter_Miami_7.9.25-165.jpg',
    ],
    [
      'mia-portrait',
      'mia-05.webp',
      1280,
      1768,
      162824,
      'A close portrait of Lionel Messi in the Inter Miami pink shirt.',
      'The captain, close up.',
      '88a1258fc574',
      'Lionel_Messi_NE_Revolution_Inter_Miami_7.9.25-178_(cropped_2).jpg',
    ],
    [
      'mia-ball',
      'mia-06.webp',
      1280,
      1920,
      397894,
      'Lionel Messi moves with the ball in the Inter Miami pink kit.',
      'In possession, in pink.',
      '60468e6ca8d2',
      'Lionel_Messi_NE_Revolution_Inter_Miami_7.9.25-183.jpg',
    ],
    [
      'mia-wave',
      'mia-07.webp',
      1280,
      1920,
      376280,
      'Lionel Messi raises a hand to the crowd during an Inter Miami match.',
      'A wave to the away support.',
      '41cd3a79e83c',
      'Lionel_Messi_NE_Revolution_Inter_Miami_7.9.25-203.jpg',
    ],
    [
      'mia-crest',
      'mia-08.webp',
      1280,
      1504,
      274486,
      'A detail of the Inter Miami crest on the pink shirt.',
      'The crest, in pink.',
      '092be67506a7',
      'Inter_Miami_Crest_on_Lionel_Messi_NE_Revolution_Inter_Miami_7.9.25-055_(cropped).jpg',
    ],
  ] as const).map(([id, file, width, height, bytes, alt, caption, sha256Prefix, commonsFile]) => ({
    id,
    chapter: 'inter-miami' as const,
    src: publicAsset(`media/${file}`),
    width,
    height,
    bytes,
    sha256Prefix,
    alt,
    caption,
    year: 2025,
    kind: 'match' as const,
    credit: {
      kind: 'commons' as const,
      author: 'Bryan Berlin',
      license: 'CC BY-SA 4.0' as const,
      sourceUrl: `https://commons.wikimedia.org/wiki/File:${commonsFile.replace(/ /g, '_')}`,
    },
  })),
];

export const getImage = (id: string): ImageAsset | undefined =>
  IMAGES.find((image) => image.id === id);

export const getImages = (ids: readonly string[]): ImageAsset[] =>
  ids.map((id) => getImage(id)).filter((image): image is ImageAsset => Boolean(image));

export const getChapterImages = (chapter: ChapterId): ImageAsset[] =>
  IMAGES.filter((image) => image.chapter === chapter);

