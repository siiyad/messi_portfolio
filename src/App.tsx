import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SiteNav } from './components/SiteNav';
import { SiteFooter } from './components/SiteFooter';
import { getChapter, getChapterByPath } from './data/chapters';
import { getImage } from './data/media/images';
import { SITE } from './data/site';
import { scrollToTop } from './lib/scroll';
import { usePageMeta } from './lib/usePageMeta';
import { useSmoothScroll } from './lib/useSmoothScroll';
import { UniverseProvider } from './universe/UniverseContext';

const ExperienceShell = lazy(() =>
  import('./universe/ExperienceShell').then((module) => ({ default: module.ExperienceShell }))
);

const CreditsPage = lazy(() =>
  import('./pages/CreditsPage').then((module) => ({ default: module.CreditsPage }))
);

function ChapterMetaSync() {
  const location = useLocation();
  const chapter = getChapterByPath(location.pathname);
  const heroImage = getImage(chapter.hero.imageId);
  const onCredits = location.pathname.startsWith('/credits');

  usePageMeta({
    title: onCredits ? 'Credits & sources — Messi Legacy V3' : chapter.metaTitle,
    description: onCredits
      ? 'Provenance, licences, sources and editorial method for Messi Legacy V3.'
      : chapter.metaDescription,
    path: onCredits ? '/credits' : chapter.route,
    image: heroImage ? new URL(heroImage.src, SITE.url).toString() : undefined,
  });

  useEffect(() => {
    scrollToTop(true);
    const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 380);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [location.pathname]);

  return null;
}

function PageLoader() {
  return (
    <div className="universe-boot-loader" role="status" aria-label="Preparing 3D stadium world">
      <span className="universe-badge-dot" aria-hidden="true" />
      <span>Entering the stadium…</span>
    </div>
  );
}

function Shell() {
  useSmoothScroll();
  const location = useLocation();
  const onCredits = location.pathname.startsWith('/credits');
  const activeChapter = getChapterByPath(location.pathname).id;
  // Ensure chapter record is resolved cleanly for meta & accessibility
  getChapter(activeChapter);

  return (
    <UniverseProvider chapter={activeChapter}>
      <ChapterMetaSync />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteNav />
      <main id="main" tabIndex={-1} className="universe-main">
        {!onCredits && (
          <Suspense fallback={<PageLoader />}>
            <ExperienceShell />
          </Suspense>
        )}
        <Routes>
          <Route path="/" element={null} />
          <Route path="/argentina" element={null} />
          <Route path="/barcelona" element={null} />
          <Route path="/psg" element={null} />
          <Route path="/inter-miami" element={null} />
          <Route
            path="/credits"
            element={
              <Suspense fallback={<PageLoader />}>
                <CreditsPage />
              </Suspense>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <SiteFooter />
    </UniverseProvider>
  );
}

const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

export default function App() {
  return (
    <BrowserRouter basename={routerBasename}>
      <Shell />
    </BrowserRouter>
  );
}
