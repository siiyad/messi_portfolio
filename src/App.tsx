import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';

// Page components - lazy loaded for code splitting
const ArgentinaPage = lazy(() => import('./pages/ArgentinaPage').then(m => ({ default: m.ArgentinaPage })));
const BarcelonaPage = lazy(() => import('./pages/BarcelonaPage').then(m => ({ default: m.BarcelonaPage })));
const PSGPage = lazy(() => import('./pages/PSGPage').then(m => ({ default: m.PSGPage })));
const InterMiamiPage = lazy(() => import('./pages/InterMiamiPage').then(m => ({ default: m.InterMiamiPage })));

// Loading fallback
const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#68a7dd]">
    <div className="text-center">
      <div className="w-12 h-12 border-4 border-amber-300 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
      <p className="text-white/70 text-sm tracking-wide uppercase">Loading Messi Legacy...</p>
    </div>
  </div>
);

export default function App() {
  return (
    <BrowserRouter>
      <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col font-body text-neutral-900 select-none">
        <Navbar />
        <main className="flex-1">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<ArgentinaPage />} />
              <Route path="/argentina" element={<ArgentinaPage />} />
              <Route path="/barcelona" element={<BarcelonaPage />} />
              <Route path="/psg" element={<PSGPage />} />
              <Route path="/inter-miami" element={<InterMiamiPage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}