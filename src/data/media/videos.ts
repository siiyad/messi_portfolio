/**
 * Canonical video manifest — Messi Legacy V2.
 *
 * Six clips are cleared for use. They were inspected frame by frame so the
 * descriptions match what is actually on screen. No PSG or Inter Miami footage
 * is listed because none was available with a recorded licence; those chapters
 * use photographic editorial blocks instead.
 */

import { publicAsset } from '@/src/lib/assets';
import type { ChapterId } from './images';

export type VideoKind = 'match' | 'matchday' | 'portrait' | 'tribute' | 'shirt';

export interface VideoAsset {
  id: string;
  chapter: ChapterId;
  src: string;
  poster: string;
  title: string;
  description: string;
  duration: number;
  width: number;
  height: number;
  orientation: 'portrait' | 'landscape';
  hasAudio: false;
  kind: VideoKind;
  sha256Prefix: string;
  credit: {
    author: string;
    license: string;
    sourceUrl: string;
  };
}

export const VIDEOS: readonly VideoAsset[] = [
  {
    id: 'arg-shirt',
    chapter: 'argentina',
    src: publicAsset('media/video-argentina-jersey.mp4'),
    poster: publicAsset('media/poster-argentina-jersey.webp'),
    title: 'The No. 10 Shirt',
    description:
      'A slow study of the Argentina home shirt and the number that became a national symbol.',
    duration: 15.033,
    width: 540,
    height: 960,
    orientation: 'portrait',
    hasAudio: false,
    kind: 'shirt',
    sha256Prefix: '8b1768db94d3',
    credit: {
      author: 'Original project archive',
      license: 'Project archive',
      sourceUrl: 'https://pub-e7569c5a864248bbbb54a97b92d506f2.r2.dev/vid1.mp4',
    },
  },
  {
    id: 'arg-matchday',
    chapter: 'argentina',
    src: publicAsset('media/video-argentina-era.mp4'),
    poster: publicAsset('media/poster-argentina-era.webp'),
    title: 'Argentina, Matchday',
    description:
      'Murals, supporters and Argentina on the pitch: a portrait of the country around its team.',
    duration: 82.266,
    width: 540,
    height: 960,
    orientation: 'portrait',
    hasAudio: false,
    kind: 'matchday',
    sha256Prefix: '73ed51f9f96e',
    credit: {
      author: 'Original project archive',
      license: 'Project archive',
      sourceUrl: 'https://pub-e7569c5a864248bbbb54a97b92d506f2.r2.dev/vid3.mp4',
    },
  },
  {
    id: 'arg-portrait-film',
    chapter: 'argentina',
    src: publicAsset('media/video-messi-interview.mp4'),
    poster: publicAsset('media/poster-messi-interview.webp'),
    title: 'In Front of the Camera',
    description:
      'An interview montage: Messi, a stadium at night, and the No. 10 shirt rendered in light.',
    duration: 23.966,
    width: 1100,
    height: 618,
    orientation: 'landscape',
    hasAudio: false,
    kind: 'portrait',
    sha256Prefix: 'f22c4015b8a2',
    credit: {
      author: 'Original project archive',
      license: 'Project archive',
      sourceUrl:
        'https://pub-e7569c5a864248bbbb54a97b92d506f2.r2.dev/ssstwitter.com_1791472171699.mp4',
    },
  },
  {
    id: 'arg-2026-highlights',
    chapter: 'argentina',
    src: publicAsset('media/video-barcelona-highlights.mp4'),
    poster: publicAsset('media/poster-barcelona-highlights.webp'),
    title: 'Argentina, 2026 Away Kit',
    description:
      'Match action corrected to Argentina after frame-by-frame audit (dark navy 2026 away kit with World Cup 2026 training bibs and Argentina squadmates). Legacy filename preserved for SHA-256 audit continuity.',
    duration: 31.567,
    width: 540,
    height: 960,
    orientation: 'portrait',
    hasAudio: false,
    kind: 'match',
    sha256Prefix: '1763487226a7',
    credit: {
      author: 'Original project archive',
      license: 'Project archive',
      sourceUrl: 'https://pub-e7569c5a864248bbbb54a97b92d506f2.r2.dev/vid2.mp4',
    },
  },
  {
    id: 'bar-chelsea',
    chapter: 'barcelona',
    src: publicAsset('media/video-barcelona-chelsea.mp4'),
    poster: publicAsset('media/poster-barcelona-chelsea.webp'),
    title: 'Camp Nou, 2012',
    description:
      'Wide footage from Barcelona v Chelsea in the 2012 Champions League semi-final.',
    duration: 10.666,
    width: 960,
    height: 540,
    orientation: 'landscape',
    hasAudio: false,
    kind: 'match',
    sha256Prefix: '50308397eaf2',
    credit: {
      author: 'Marc Cluet',
      license: 'CC BY 3.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:FC_Barcelona_-_Chelsea_FC_-_Messi_misses_a_penalty.ogv',
    },
  },
  {
    id: 'bar-era',
    chapter: 'barcelona',
    src: publicAsset('media/video-barcelona-era.mp4'),
    poster: publicAsset('media/poster-barcelona-era.webp'),
    title: 'End of an Era',
    description:
      'An animated tribute to Messi’s Barcelona years — illustration, not match footage.',
    duration: 113.867,
    width: 960,
    height: 540,
    orientation: 'landscape',
    hasAudio: false,
    kind: 'tribute',
    sha256Prefix: 'bd30126438f4',
    credit: {
      author: 'Omar Momani',
      license: 'CC BY 3.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Messi._Barcelona_(End_of_an_Era).webm',
    },
  },
];

export const getVideosByChapter = (chapter: ChapterId): VideoAsset[] =>
  VIDEOS.filter((video) => video.chapter === chapter);

export const getVideo = (id: string): VideoAsset | undefined =>
  VIDEOS.find((video) => video.id === id);
