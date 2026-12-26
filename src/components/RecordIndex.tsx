import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Chapter } from '../data/chapters';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

const numberFormatter = new Intl.NumberFormat('en-US');

function RecordValue({ value }: { value: number }) {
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
        const duration = 1500;

        const tick = (now: number) => {
          if (cancelled) return;
          const progress = Math.min((now - startedAt) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 4);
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

interface RecordIndexProps {
  chapter: Chapter;
}

export function RecordIndex({ chapter }: RecordIndexProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const context = gsap.context(() => {
      if (reducedMotion) return;

      gsap.from('.record-head > *', {
        y: 24,
        autoAlpha: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: root, start: 'top 72%', once: true },
      });
      gsap.from('.record-cell', {
        y: 44,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: root, start: 'top 62%', once: true },
      });
      gsap.from('.record-rule', {
        scaleX: 0,
        transformOrigin: 'left',
        duration: 1,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: root, start: 'top 68%', once: true },
      });
    }, root);

    return () => context.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={rootRef}
      className={`record-index record-index--${chapter.id}`}
      aria-labelledby={`record-${chapter.id}`}
    >
      <div className="container record-inner">
        <header className="record-head">
          <p className="record-kicker">{chapter.stats.label}</p>
          <h2 className="record-title" id={`record-${chapter.id}`}>
            {chapter.stats.title}
          </h2>
          <p className="record-note">{chapter.stats.note}</p>
        </header>

        <span className="record-rule" aria-hidden="true" />

        <div className="record-grid">
          {chapter.stats.items.map((item, index) => (
            <article className="record-cell" key={item.label}>
              <span className="record-cell-index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <strong className="record-cell-value">
                <RecordValue value={item.value} />
                {item.suffix ? <sup>{item.suffix}</sup> : null}
              </strong>
              <h3 className="record-cell-label">{item.label}</h3>
              <p className="record-cell-note">{item.note}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
