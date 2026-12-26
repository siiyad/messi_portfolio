import { useEffect, useRef } from 'react';
import type { ChapterStat } from '../data/chapters';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';

interface AnimatedStatsProps {
  items: ChapterStat[];
}

const formatter = new Intl.NumberFormat('en-US');

export function AnimatedStats({ items }: AnimatedStatsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const valueRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let frame = 0;
    let cancelled = false;

    const setFinalValues = () => {
      items.forEach((item, index) => {
        const element = valueRefs.current[index];
        if (element) element.textContent = formatter.format(item.value);
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();

        if (reducedMotion) {
          setFinalValues();
          return;
        }

        const startedAt = performance.now();
        const duration = 1500;

        const tick = (now: number) => {
          if (cancelled) return;
          const progress = Math.min((now - startedAt) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);

          items.forEach((item, index) => {
            const element = valueRefs.current[index];
            if (element) {
              element.textContent = formatter.format(Math.round(item.value * eased));
            }
          });

          if (progress < 1) frame = requestAnimationFrame(tick);
        };

        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.35 }
    );

    observer.observe(root);

    return () => {
      cancelled = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [items, reducedMotion]);

  return (
    <div className="stats-grid" ref={rootRef}>
      {items.map((item, index) => (
        <div
          className="stat"
          key={item.label}
          role="group"
          aria-label={`${formatter.format(item.value)}${item.suffix ?? ''} ${item.label}`}
        >
          <span className="stat-value" aria-hidden="true">
            <span ref={(element) => { valueRefs.current[index] = element; }}>0</span>
            {item.suffix ? <sup>{item.suffix}</sup> : null}
          </span>
          <span className="stat-label">{item.label}</span>
          <p className="stat-note">{item.note}</p>
        </div>
      ))}
    </div>
  );
}
