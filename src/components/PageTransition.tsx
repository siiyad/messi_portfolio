import { useEffect, useLayoutEffect } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scrollToHash, scrollToTop } from '../lib/scroll';

interface PageTransitionProps {
  children: ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();

  useLayoutEffect(() => {
    if (location.hash) {
      scrollToHash(location.hash);
    } else {
      scrollToTop(true);
    }
  }, [location.hash, location.pathname]);

  useEffect(() => {
    // A lazy route can mount after the layout effect, so a hash target may not
    // exist yet. Retry after the page has rendered instead of leaving the
    // visitor at the previous scroll position.
    const firstFrame = requestAnimationFrame(() => {
      if (location.hash) scrollToHash(location.hash);
      ScrollTrigger.refresh();
    });
    const retry = window.setTimeout(() => {
      if (location.hash) scrollToHash(location.hash);
      ScrollTrigger.refresh();
    }, 450);

    return () => {
      cancelAnimationFrame(firstFrame);
      window.clearTimeout(retry);
    };
  }, [location.hash, location.pathname]);

  return (
    <div className="page-transition" key={`${location.pathname}${location.hash}`}>
      {children}
    </div>
  );
}
