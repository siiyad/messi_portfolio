import type { Chapter } from '../data/chapters';
import { CareerTimeline } from './CareerTimeline';

interface ChapterTimelineProps {
  chapter: Chapter;
}

export function ChapterTimeline({ chapter }: ChapterTimelineProps) {
  return (
    <section
      className={`chapter-timeline chapter-timeline--${chapter.id}`}
      aria-labelledby={`timeline-${chapter.id}`}
    >
      <div className="container chapter-timeline-layout">
        <header className="chapter-timeline-head">
          <p className="chapter-timeline-kicker">{chapter.timeline.label}</p>
          <h2 className="chapter-timeline-title" id={`timeline-${chapter.id}`}>
            {chapter.timeline.title}
          </h2>
          <p className="chapter-timeline-note">{chapter.timeline.intro}</p>
          <span className="chapter-timeline-count" aria-hidden="true">
            {String(chapter.timeline.items.length).padStart(2, '0')} moments
          </span>
        </header>

        <div className="chapter-timeline-body">
          <CareerTimeline items={chapter.timeline.items} />
        </div>
      </div>
    </section>
  );
}
