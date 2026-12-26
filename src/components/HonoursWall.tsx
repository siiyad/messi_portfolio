import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Chapter } from '../data/chapters';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface HonoursWallProps {
  chapter: Chapter;
}

export function HonoursWall({ chapter }: HonoursWallProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const context = gsap.context(() => {
      if (reducedMotion) return;

      gsap.from('.honours-head > *', {
        y: 22,
        autoAlpha: 0,
        duration: 0.85,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: root, start: 'top 74%', once: true },
      });
      gsap.from('.honours-item', {
        y: 26,
        autoAlpha: 0,
        duration: 0.75,
        ease: 'power2.out',
        stagger: 0.08,
        scrollTrigger: { trigger: root, start: 'top 62%', once: true },
      });
      gsap.from('.honours-rule', {
        scaleX: 0,
        transformOrigin: 'left',
        duration: 1,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: root, start: 'top 66%', once: true },
      });
    }, root);

    return () => context.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={rootRef}
      className={`honours honours--${chapter.id}`}
      aria-labelledby={`honours-${chapter.id}`}
    >
      <div className="container honours-inner">
        <header className="honours-head">
          <p className="honours-kicker">{chapter.honours.label}</p>
          <h2 className="honours-title" id={`honours-${chapter.id}`}>
            {chapter.honours.title}
          </h2>
          <p className="honours-note">{chapter.honours.intro}</p>
          <span className="honours-count" aria-hidden="true">
            {String(chapter.honours.items.length).padStart(2, '0')} entries
          </span>
        </header>

        <span className="honours-rule" aria-hidden="true" />

        <ol className="honours-list">
          {chapter.honours.items.map((honour, index) => (
            <li className="honours-item" key={`${honour.year}-${honour.title}`}>
              <span className="honours-item-index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="honours-item-year">{honour.year}</span>
              <h3 className="honours-item-title">{honour.title}</h3>
              <p className="honours-item-detail">{honour.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
