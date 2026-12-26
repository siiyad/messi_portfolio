import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { TimelineEntry } from '../data/chapters';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const TAG_LABELS: Record<NonNullable<TimelineEntry['tag']>, string> = {
  debut: 'First',
  title: 'Honour',
  record: 'Record',
  chapter: 'Chapter',
  farewell: 'Farewell',
};

interface CareerTimelineProps {
  items: TimelineEntry[];
}

export function CareerTimeline({ items }: CareerTimelineProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const context = gsap.context(() => {
      const fill = root.querySelector('.timeline-spine-fill');
      if (reducedMotion) {
        gsap.set(fill, { scaleY: 1 });
        return;
      }
      gsap.fromTo(
        fill,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 72%',
            end: 'bottom 72%',
            scrub: 0.5,
          },
        }
      );
    }, rootRef);

    return () => context.revert();
  }, [reducedMotion]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const entries = Array.from(root.querySelectorAll<HTMLElement>('.timeline-item'));

    if (reducedMotion) {
      entries.forEach((entry) => {
        entry.dataset.active = 'true';
      });
      return;
    }

    const observer = new IntersectionObserver(
      (records) => {
        records.forEach((record) => {
          if (record.isIntersecting) {
            (record.target as HTMLElement).dataset.active = 'true';
          }
        });
      },
      { rootMargin: '-38% 0px -42% 0px', threshold: 0 }
    );

    entries.forEach((entry) => observer.observe(entry));
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <div className="timeline" ref={rootRef}>
      <div className="timeline-spine" aria-hidden="true">
        <span className="timeline-spine-fill" />
      </div>
      <ol className="timeline-list">
        {items.map((item) => (
          <li
            className="timeline-item"
            key={`${item.year}-${item.title}`}
            data-active="false"
          >
            <span className="timeline-year">{item.year}</span>
            <div className="timeline-content">
              <h3 className="timeline-title">{item.title}</h3>
              <p className="timeline-body">{item.body}</p>
              {item.tag ? <span className="timeline-tag">{TAG_LABELS[item.tag]}</span> : null}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
