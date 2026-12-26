import type { CSSProperties } from 'react';
import type { ChapterId } from '../data/media/images';
import { getImage, getImages } from '../data/media/images';
import { getVideo, getVideosByChapter } from '../data/media/videos';
import { getChapter, getChapterByPath } from '../data/chapters';
import { SITE } from '../data/site';
import { usePageMeta } from '../lib/usePageMeta';
import { ChapterHero } from '../components/ChapterHero';
import { ChapterIntro } from '../components/ChapterIntro';
import { IconicMoment } from '../components/IconicMoment';
import { MilestoneRail } from '../components/MilestoneRail';
import { RecordIndex } from '../components/RecordIndex';
import { PinnedVideoStory } from '../components/PinnedVideoStory';
import { VideoArchive } from '../components/VideoArchive';
import { HonoursWall } from '../components/HonoursWall';
import { PhotoArchive } from '../components/PhotoArchive';
import { HorizontalPhotoStrip } from '../components/HorizontalPhotoStrip';
import { ChapterTimeline } from '../components/ChapterTimeline';
import { ChapterConclusion } from '../components/ChapterConclusion';

interface ChapterPageProps {
  id: ChapterId;
}

type SectionKey =
  | 'intro'
  | 'moment'
  | 'milestones'
  | 'record'
  | 'video'
  | 'honours'
  | 'archive'
  | 'strip'
  | 'timeline'
  | 'videoArchive';

const SEQUENCES: Record<ChapterId, SectionKey[]> = {
  argentina: [
    'moment',
    'intro',
    'milestones',
    'video',
    'honours',
    'archive',
    'strip',
    'timeline',
    'videoArchive',
  ],
  barcelona: [
    'intro',
    'video',
    'record',
    'moment',
    'honours',
    'archive',
    'strip',
    'timeline',
    'videoArchive',
  ],
  psg: ['intro', 'moment', 'record', 'honours', 'archive', 'timeline'],
  'inter-miami': ['intro', 'moment', 'milestones', 'honours', 'archive', 'timeline'],
};

export function ChapterPage({ id }: ChapterPageProps) {
  const chapter = getChapter(id);
  const heroImage = getImage(chapter.hero.imageId);
  const introImage = getImage(chapter.intro.imageId);
  const galleryImages = getImages(chapter.gallery.imageIds);
  const stripImages = getImages(chapter.strip.imageIds);
  const videos = getVideosByChapter(id);
  const featureVideo = chapter.feature.videoId ? getVideo(chapter.feature.videoId) : undefined;
  const nextChapter = getChapterByPath(chapter.next.to);
  const nextImage = getImage(nextChapter.hero.imageId);
  const sequence = SEQUENCES[id];

  usePageMeta({
    title: chapter.metaTitle,
    description: chapter.metaDescription,
    path: chapter.route,
    image: heroImage ? new URL(heroImage.src, SITE.url).toString() : undefined,
  });

  const chapterStyle = {
    '--accent': chapter.accent,
    '--accent-soft': chapter.accentSoft,
  } as CSSProperties;

  return (
    <div className="chapter" data-chapter={chapter.id} style={chapterStyle}>
      <ChapterHero chapter={chapter} />

      {sequence.map((key) => {
        switch (key) {
          case 'intro':
            return introImage ? (
              <ChapterIntro chapter={chapter} image={introImage} key={key} />
            ) : null;

          case 'moment':
            return <IconicMoment chapter={chapter} key={key} />;

          case 'milestones':
            return <MilestoneRail chapter={chapter} key={key} />;

          case 'record':
            return <RecordIndex chapter={chapter} key={key} />;

          case 'video':
            return featureVideo ? (
              <PinnedVideoStory
                key={key}
                video={featureVideo}
                label={chapter.feature.label}
                title={chapter.feature.title}
                body={chapter.feature.body}
                note={chapter.feature.note}
              />
            ) : null;

          case 'honours':
            return <HonoursWall chapter={chapter} key={key} />;

          case 'archive':
            return galleryImages.length > 0 ? (
              <PhotoArchive chapter={chapter} images={galleryImages} key={key} />
            ) : null;

          case 'strip':
            return stripImages.length > 1 ? (
              <HorizontalPhotoStrip
                key={key}
                label={chapter.strip.label}
                title={chapter.strip.title}
                images={stripImages}
              />
            ) : null;

          case 'timeline':
            return <ChapterTimeline chapter={chapter} key={key} />;

          case 'videoArchive':
            return videos.length > 0 ? (
              <VideoArchive
                key={key}
                label="The Moving Image"
                title="Verified footage only."
                intro="Every clip below is silent archive footage or an attributed animation. Each is captioned with what it actually shows."
                videos={videos}
              />
            ) : null;

          default:
            return null;
        }
      })}

      <ChapterConclusion chapter={chapter} nextChapter={nextChapter} image={nextImage} />
    </div>
  );
}
