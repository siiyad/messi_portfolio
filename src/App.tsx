import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { SiteNav } from './components/SiteNav';
import { SiteFooter } from './components/SiteFooter';
import { PageTransition } from './components/PageTransition';
import { getChapterByPath } from './data/chapters';
import { useSmoothScroll } from './lib/useSmoothScroll';

const UniverseStage = lazy(() =>
  import('./universe/UniverseStage').then((module) => ({ default: module.UniverseStage }))
);

const ArgentinaPage = lazy(() =>
  import('./pages/ArgentinaPage').then((module) => ({ default: module.ArgentinaPage }))
);
const BarcelonaPage = lazy(() =>
  import('./pages/BarcelonaPage').then((module) => ({ default: module.BarcelonaPage }))
);
const PSGPage = lazy(() =>
  import('./pages/PSGPage').then((module) => ({ default: module.PSGPage }))
);
const InterMiamiPage = lazy(() =>
  import('./pages/InterMiamiPage').then((module) => ({ default: module.InterMiamiPage }))
);
const CreditsPage = lazy(() =>
  import('./pages/CreditsPage').then((module) => ({ default: module.CreditsPage }))
);

function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-label="Loading chapter">
      <span aria-hidden="true" />
    </div>
  );
}

function AppRoutes() {
  const location = useLocation();

  return (
    <PageTransition>
      <Suspense fallback={<PageLoader />}>
        <Routes location={location}>
          <Route path="/" element={<ArgentinaPage />} />
          <Route path="/argentina" element={<ArgentinaPage />} />
          <Route path="/barcelona" element={<BarcelonaPage />} />
          <Route path="/psg" element={<PSGPage />} />
          <Route path="/inter-miami" element={<InterMiamiPage />} />
          <Route path="/credits" element={<CreditsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </PageTransition>
  );
}

function Shell() {
  useSmoothScroll();
  const location = useLocation();
  const onCredits = location.pathname.startsWith('/credits');
  const activeChapter = getChapterByPath(location.pathname).id;

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteNav />
      <main id="main" tabIndex={-1}>
        {!onCredits && (
          <Suspense
            fallback={
              <section className="universe-stage universe-stage--fallback" aria-label="Loading 3D stadium">
                <div className="universe-fallback-inner container">
                  <p className="universe-kicker">Preparing 3D arena…</p>
                </div>
              </section>
            }
          >
            <UniverseStage chapter={activeChapter} />
          </Suspense>
        )}
        <AppRoutes />
      </main>
      <SiteFooter />
    </>
  );
}

/**
 * Keep routing inside the deploy base. On Vercel this is "/"; the GitHub
 * Pages workflow builds with BASE_PATH=/messi_portfolio/, so React Router
 * needs the same prefix or every link would escape the project site.
 */
const routerBasename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

export default function App() {
  return (
    <BrowserRouter basename={routerBasename}>
      <Shell />
    </BrowserRouter>
  );
}
