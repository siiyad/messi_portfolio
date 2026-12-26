import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';
import { registerLenis } from './scroll';

gsap.registerPlugin(ScrollTrigger);

/**
 * One smooth-scroll owner for the whole application.
 *
 * Lenis drives scroll, the GSAP ticker drives Lenis, and ScrollTrigger listens
 * to Lenis. That ordering stops the two systems fighting over scroll position.
 * When the visitor prefers reduced motion, native scrolling is kept and no
 * Lenis instance is created.
 */
export function useSmoothScroll(): void {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      registerLenis(null);
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      infinite: false,
    });

    registerLenis(lenis);

    const onScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    ScrollTrigger.config({ ignoreMobileResize: true });

    return () => {
      lenis.off('scroll', onScroll);
      gsap.ticker.remove(tick);
      lenis.destroy();
      registerLenis(null);
    };
  }, [reducedMotion]);
}
