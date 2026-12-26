import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Chapter, ChapterStat } from '../data/chapters';
import { useMediaQuery } from '../lib/useMediaQuery';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const numberFormatter = new Intl.NumberFormat('en-US');

function Counter({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (reducedMotion) {
      element.textContent = numberFormatter.format(value);
      return;
    }

    let frame = 0;
    let cancelled = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();

        const startedAt = performance.now();
        const duration = 1400;

        const tick = (now: number) => {
          if (cancelled) return;
          const progress = Math.min((now - startedAt) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          element.textContent = numberFormatter.format(Math.round(value * eased));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };

        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );

    observer.observe(element);

    return () => {
      cancelled = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reducedMotion, value]);

  return <span ref={ref}>{numberFormatter.format(reducedMotion ? value : 0)}</span>;
}

interface MilestoneRailProps {
  chapter: Chapter;
}

export function MilestoneRail({ chapter }: MilestoneRailProps) {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLOListElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const isCompact = useMediaQuery('(max-width: 900px)');
  const isStatic = reducedMotion || isCompact;

  useLayoutEffect(() => {
    const root = rootRef.current;
    const track = trackRef.current;
    if (!root || !track || isStatic) return;

    const context = gsap.context(() => {
      const distance = () =>
        Math.max(0, track.scrollWidth - (track.parentElement?.clientWidth ?? window.innerWidth));

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: () => `+=${distance() + window.innerHeight * 0.35}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressRef.current) {
              progressRef.current.style.transform = `scaleX(${Math.max(self.progress, 0.02)})`;
            }
          },
        },
      });

      return () => tween.kill();
    }, rootRef);

    return () => context.revert();
  }, [isStatic]);

  return (
    <section
      ref={rootRef}
      className={`milestones milestones--${chapter.id}${isStatic ? ' milestones--static' : ''}`}
      aria-labelledby={`milestones-${chapter.id}`}
    >
      <div className="milestone-stage">
        <header className="milestone-head">
          <p className="milestone-kicker">{chapter.stats.label}</p>
          <h2 className="milestone-title" id={`milestones-${chapter.id}`}>
            {chapter.stats.title}
          </h2>
          <p className="milestone-note">{chapter.stats.note}</p>
          <span className="milestone-count" aria-hidden="true">
            01 — {String(chapter.stats.items.length).padStart(2, '0')}
          </span>
        </header>

        <div className="milestone-viewport">
          <ol className="milestone-track" ref={trackRef}>
            {chapter.stats.items.map((item: ChapterStat, index) => (
              <li className="milestone-card" key={item.label}>
                <span className="milestone-index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="milestone-value">
                  <Counter value={item.value} />
                  {item.suffix ? <sup>{item.suffix}</sup> : null}
                </span>
                <h3 className="milestone-label">{item.label}</h3>
                <p className="milestone-detail">{item.note}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="milestone-progress" aria-hidden="true">
          <span ref={progressRef} />
        </div>
      </div>
    </section>
  );
}
