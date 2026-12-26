import type { Chapter } from '../data/chapters';
import { ArgentinaHero } from './heroes/ArgentinaHero';
import { BarcelonaHero } from './heroes/BarcelonaHero';
import { ParisHero } from './heroes/ParisHero';
import { MiamiHero } from './heroes/MiamiHero';

interface ChapterHeroProps {
  chapter: Chapter;
}

export function ChapterHero({ chapter }: ChapterHeroProps) {
  switch (chapter.id) {
    case 'argentina':
      return <ArgentinaHero chapter={chapter} />;
    case 'barcelona':
      return <BarcelonaHero chapter={chapter} />;
    case 'psg':
      return <ParisHero chapter={chapter} />;
    case 'inter-miami':
      return <MiamiHero chapter={chapter} />;
  }
}
