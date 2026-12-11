import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { publicAsset } from '@/src/lib/assets';
import { CLUB_IDENTITIES } from '@/src/data/messi';

const CLUB_ROUTES = [
  { id: 'argentina', label: 'ARGENTINA', short: 'ARG' },
  { id: 'barcelona', label: 'BARCELONA', short: 'BAR' },
  { id: 'psg', label: 'PSG', short: 'PSG' },
  { id: 'inter-miami', label: 'INTER MIAMI', short: 'MIA' },
] as const;

export const Navbar: React.FC = () => {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Track scroll for background opacity
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const currentClub = CLUB_ROUTES.find(r => location.pathname === `/${r.id}` || (r.id === 'argentina' && location.pathname === '/'))?.id || 'argentina';

  // Close the mobile drawer on Escape and lock the page behind it.
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [isMobileMenuOpen]);

  // Reset the drawer whenever the route changes.
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
          isScrolled ? 'bg-white/95 backdrop-blur-md shadow-[0_2px_20px_-4px_rgba(26,26,46,0.08)]' : 'bg-transparent'
        }`}
      >
        <div className="w-full max-w-7xl mx-auto px-6 sm:px-8 pt-5 pb-3 flex items-center justify-between">
          {/* Zone 1: Logo / Home Link */}
          <NavLink
            to="/"
            onClick={(e) => {
              if (location.pathname === '/') {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
              setIsMobileMenuOpen(false);
            }}
            className="group flex items-center gap-3 select-none transition-transform hover:scale-[1.02] active:scale-[0.98] z-50"
            title="Lionel Messi — Home"
            aria-label="Lionel Messi — Home"
          >
            {/* Messi avatar */}
            <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden bg-slate-900 border border-white/20 shadow-lg">
              <img
                src={publicAsset('images/messi_head_avatar_1791395513045.jpg')}
                alt="Lionel Messi"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top select-none pointer-events-none"
                width={128}
                height={128}
                decoding="async"
              />
            </div>

            {/* Text wordmark */}
            <div className="flex flex-col hidden sm:block">
              <span
                className={`text-xl sm:text-2xl font-black tracking-tight font-display leading-none drop-shadow-sm transition-colors duration-500 ${
                  isScrolled ? 'text-slate-900 drop-shadow-none' : 'text-white'
                }`}
              >
                MESSI
              </span>
              <span
                className={`text-[10px] font-semibold tracking-widest uppercase transition-colors duration-500 ${
                  isScrolled ? 'text-slate-500' : 'text-white/70'
                }`}
              >
                Argentina #10
              </span>
            </div>
          </NavLink>

          {/* Zone 2: Club Navigation */}
          <nav className="hidden md:flex items-center gap-1" role="navigation" aria-label="Club navigation">
            {CLUB_ROUTES.map((club) => {
              const isActive = (club.id === 'argentina' && location.pathname === '/') || location.pathname === `/${club.id}`;
              const identity = CLUB_IDENTITIES[club.id as keyof typeof CLUB_IDENTITIES];

              return (
                <NavLink
                  key={club.id}
                  to={club.id === 'argentina' ? '/' : `/${club.id}`}
                  className={`relative flex items-center gap-2 px-4 py-2.5 rounded-full font-semibold text-sm tracking-wide uppercase transition-all duration-300 ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-[0_4px_16px_-4px_rgba(0,0,0,0.12)]'
                      : isScrolled
                        ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                        : 'text-white/90 hover:text-white hover:bg-white/10'
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {/* Club color indicator */}
                  <span
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      isActive ? 'scale-100 opacity-100' : 'scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-100'
                    }`}
                    style={{ backgroundColor: identity.colors.accent }}
                  />
                  <span className="relative z-10 whitespace-nowrap">
                    {club.label}
                  </span>
                </NavLink>
              );
            })}
          </nav>

          {/* Zone 3: Mobile Menu Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`md:hidden p-2 rounded-full transition-colors ${
                isScrolled
                  ? 'text-slate-700 hover:text-slate-900 hover:bg-slate-100'
                  : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-club-menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <>
          <div className="md:hidden fixed inset-0 z-[45] bg-black/60 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />

          <div id="mobile-club-menu" className="md:hidden fixed inset-y-0 right-0 z-[46] w-[85vw] max-w-sm bg-white shadow-[0_0_40px_rgba(0,0,0,0.2)] animate-fade-in overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-8">
                <span className="font-black text-xl text-slate-900">Choose Chapter</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <nav className="space-y-2" role="navigation" aria-label="Mobile club navigation">
                {CLUB_ROUTES.map((club) => {
                  const isActive = (club.id === 'argentina' && location.pathname === '/') || location.pathname === `/${club.id}`;
                  const identity = CLUB_IDENTITIES[club.id as keyof typeof CLUB_IDENTITIES];

                  return (
                    <NavLink
                      key={club.id}
                      to={club.id === 'argentina' ? '/' : `/${club.id}`}
                      className={`flex items-center gap-4 px-4 py-4 rounded-xl font-semibold transition-all duration-300 ${
                        isActive
                          ? 'bg-gradient-to-r from-[#d4a574] to-[#b8956a] text-white shadow-[0_4px_16px_-4px_rgba(212,165,116,0.4)]'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                      style={{
                        borderLeft: `4px solid ${isActive ? identity.colors.accent : 'transparent'}`,
                      }}
                    >
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: identity.colors.accent }}
                      />
                      <div className="flex-1 text-left">
                        <p className={`text-sm tracking-widest uppercase ${isActive ? 'text-white' : 'text-slate-700'}`}>
                          {club.label}
                        </p>
                        <p className="text-[10px] text-slate-400">{identity.nickname}</p>
                      </div>
                    </NavLink>
                  );
                })}
              </nav>

              <div className="mt-8 pt-6 border-t border-slate-100">
                <NavLink
                  to="/"
                  className="flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-black text-sm tracking-widest uppercase bg-[#1a1a2e] text-white hover:bg-[#2a2a3e] transition-all duration-300"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Home
                </NavLink>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Navbar;