import { createRoot } from 'react-dom/client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import App from './App.tsx';
import './index.css';

gsap.registerPlugin(ScrollTrigger);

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
  refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 250);
};

document.addEventListener(
  'load',
  (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.tagName === 'IMG') scheduleRefresh();
  },
  true
);

window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });

createRoot(document.getElementById('root')!).render(<App />);
