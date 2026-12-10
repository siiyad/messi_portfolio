import { CarouselItem } from './types';
import { publicAsset } from '@/src/lib/assets';

export const CAROUSEL_ITEMS: CarouselItem[] = [
  // ---- IMAGES ----
  {
    id: 'de1',
    title: 'Moment I',
    subtitle: 'A frame worth holding',
    mediaUrl: publicAsset('media/bar-01.webp'),
    mediaType: 'image',
    category: 'Portrait',
  },
  {
    id: 'de2',
    title: 'Moment II',
    subtitle: 'Frozen in time',
    mediaUrl: publicAsset('media/bar-04.webp'),
    mediaType: 'image',
    category: 'Moment',
  },
  {
    id: 'de3',
    title: 'Moment III',
    subtitle: 'The beautiful game',
    mediaUrl: publicAsset('media/bar-07.webp'),
    mediaType: 'image',
    category: 'Editorial',
  },

  // ---- VIDEOS ----
  {
    id: 'vid1',
    title: 'In Motion I',
    subtitle: 'A moment in play',
    mediaUrl: publicAsset('media/video-argentina-jersey.mp4'),
    mediaType: 'video',
    category: 'Footage',
  },
  {
    id: 'vid2',
    title: 'In Motion II',
    subtitle: 'Every step matters',
    mediaUrl: publicAsset('media/video-barcelona-highlights.mp4'),
    mediaType: 'video',
    category: 'Footage',
  },
  {
    id: 'vid3',
    title: 'In Motion III',
    subtitle: 'The art of the game',
    mediaUrl: publicAsset('media/video-argentina-era.mp4'),
    mediaType: 'video',
    category: 'Footage',
  },
];
