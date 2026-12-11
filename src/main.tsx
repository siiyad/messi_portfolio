import { createRoot } from 'react-dom/client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import App from './App.tsx';
import './index.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Initialize Lenis smooth scroll and sync with GSAP ScrollTrigger.
 * This replaces the previous manual refresh approach.
 */
const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  wheelMultiplier: 1,
  touchMultiplier: 2,
  infinite: false,
});

// Sync Lenis with GSAP ScrollTrigger
lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

/**
 * `ignoreMobileResize` stops the mobile URL bar from resizing the viewport and
 * re-running every pinned/scroll-linked animation in the middle of a scroll.
 */
ScrollTrigger.config({ ignoreMobileResize: true });

/**
 * ScrollTrigger caches trigger positions. Lazy-loaded images change the
 * document height, which invalidates those positions, so reveals could fire at
 * the wrong scroll offset (or never). Refresh whenever an image finishes
 * loading (debounced) and once the window has loaded.
 */
let refreshTimer: number | undefined;
const scheduleRefresh = () => {
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    ScrollTrigger.refresh();
    lenis.resize();
  }, 250);
};

document.addEventListener(
  'load',
  (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.tagName === 'IMG') scheduleRefresh();
  },
  true
);

window.addEventListener('load', () => {
  ScrollTrigger.refresh();
  lenis.resize();
}, { once: true });

// Expose lenis globally for debugging
(window as Window & { __lenis?: typeof lenis }).__lenis = lenis;

createRoot(document.getElementById('root')!).render(<App />);
