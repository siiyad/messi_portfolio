import { useEffect } from 'react';

/**
 * Reveal-on-scroll that cannot get stuck.
 *
 * The previous implementation used GSAP `from()` tweens driven by ScrollTrigger.
 * That pattern had three failure modes:
 *   1. `toggleActions: 'play none none reverse'` faded content back out every
 *      time the user scrolled up, so images blinked in and out while reading.
 *   2. `from()` renders the "from" state immediately, so anything whose trigger
 *      never fired stayed permanently invisible (opacity 0).
 *   3. Lazy-loaded images change the document height, which invalidated every
 *      cached trigger position, so reveals fired at the wrong scroll offset.
 *
 * This uses a single IntersectionObserver per container: elements reveal once,
 * stay revealed, and the observer always uses live geometry.
 */

export interface RevealOptions {
  /** CSS selector for the elements to reveal, scoped to the container. */
  selector: string;
  /** Seconds between consecutive reveals. */
  stagger?: number;
  /** How much of the element must be visible before revealing. */
  threshold?: number;
  /** Extra viewport margin, e.g. '200px' to reveal slightly early. */
  rootMargin?: string;
  /** Extra class names added to every target (e.g. 'reveal-scale'). */
  className?: string;
  /** Called once, the first time the container enters the viewport. */
  onEnter?: () => void;
}

export function useRevealOnScroll(
  containerRef: React.RefObject<HTMLElement | null>,
  options: RevealOptions
) {
  const {
    selector,
    stagger = 0.06,
    threshold = 0.12,
    rootMargin = '0px 0px -6% 0px',
    className = '',
    onEnter,
  } = options;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const targets = Array.from(container.querySelectorAll<HTMLElement>(selector));
    if (!targets.length) return;

    // No IntersectionObserver (very old browsers): show everything immediately.
    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => {
        el.classList.add('reveal', 'is-revealed');
      });
      onEnter?.();
      return;
    }

    targets.forEach((el, i) => {
      el.classList.add('reveal');
      if (className) el.classList.add(className);
      el.style.setProperty('--reveal-delay', `${(i % 6) * stagger}s`);
    });

    let entered = false;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          // Reveal when in view, or when the element has already been scrolled
          // past (deep links, fast scrolling, restored scroll positions) so
          // content can never be left stranded invisible above the viewport.
          const scrolledPast = entry.boundingClientRect.bottom < 0;
          if (!entry.isIntersecting && !scrolledPast) return;
          entry.target.classList.add('is-revealed');
          io.unobserve(entry.target);
        });

        if (!entered && entries.some((e) => e.isIntersecting)) {
          entered = true;
          onEnter?.();
        }
      },
      { threshold, rootMargin }
    );

    targets.forEach((el) => io.observe(el));

    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, selector, stagger, threshold, rootMargin, className]);
}

/**
 * Runs a callback the first time an element enters the viewport and never
 * again. Used to fire one-shot GSAP timelines without ScrollTrigger's
 * reverse/replay behaviour.
 */
export function useInViewOnce(
  ref: React.RefObject<HTMLElement | null>,
  onEnter: () => void,
  rootMargin = '0px 0px -10% 0px',
  threshold = 0.15
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      onEnter();
      return;
    }

    let fired = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (fired) return;
        // Fire when visible, or when the element is already above the viewport.
        const passed = entries.some((e) => e.boundingClientRect.bottom < 0);
        if (!entries.some((e) => e.isIntersecting) && !passed) return;
        fired = true;
        io.disconnect();
        onEnter();
      },
      { threshold, rootMargin }
    );

    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, rootMargin, threshold]);
}
