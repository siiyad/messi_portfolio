import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Crown, Menu, X, ChevronDown } from 'lucide-react';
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
  const [hoveredClub, setHoveredClub] = useState<string | null>(null);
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
  const clubIdentity = CLUB_IDENTITIES[currentClub as keyof typeof CLUB_IDENTITIES];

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
          isScrolled ? 'bg-white/90 backdrop-blur-md shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)]' : 'bg-transparent'
        }`}
      >
        <div className="w-full max-w-7xl mx-auto px-6 sm:px-8 pt-6 pb-2 flex items-center justify-between">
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
        className="group flex items-center gap-3.5 select-none transition-transform hover:scale-105 active:scale-95 z-50"
        title="Lionel Messi #10 — Home"
      >
        {/* Constantly Moving Animated Head Container */}
        <div className="relative animate-head-moving">
          {/* Subtle Golden Crown Aura */}
          <div className="absolute -top-2 -right-1 z-10 w-4 h-4 text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.9)]">
            <Crown className="w-4 h-4 fill-amber-300 text-amber-400" />
          </div>

          {/* Argentina Flag Golden Ring Frame */}
          <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-full p-[2px] bg-gradient-to-tr from-amber-400 via-white to-[#68a7dd] shadow-[0_0_16px_rgba(104,167,221,0.6)]">
            <div className="w-full h-full rounded-full overflow-hidden bg-slate-900 border border-white/60">
              <img
                src={publicAsset('images/messi_head_avatar.webp')}
                alt="Moving head of Lionel Messi"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top select-none pointer-events-none"
                width={128}
                height={128}
                decoding="async"
              />
            </div>
          </div>
        </div>

        {/* Text wordmark with 3 World Cup stars */}
        <div className="flex flex-col hidden sm:block">
          <div className="flex items-center gap-1.5">
            <span
              className={`text-xl sm:text-2xl font-black tracking-tight font-display leading-none drop-shadow-sm transition-colors duration-500 ${
                isScrolled ? 'text-slate-900 drop-shadow-none' : 'text-white'
              }`}
            >
              MESSI
            </span>
            <span className="text-[10px] text-amber-300 tracking-widest font-black">★★★</span>
          </div>
          <span
            className={`text-[10px] font-semibold tracking-widest uppercase transition-colors duration-500 ${
              isScrolled ? 'text-slate-500' : 'text-white/80'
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
            <div
              key={club.id}
              className="relative group"
              onMouseEnter={() => setHoveredClub(club.id)}
              onMouseLeave={() => setHoveredClub(null)}
            >
              <NavLink
                to={club.id === 'argentina' ? '/' : `/${club.id}`}
                className={`relative flex items-center gap-2 px-4 py-2.5 rounded-full font-semibold text-sm transition-all duration-300 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-[0_4px_16px_-4px_rgba(0,0,0,0.2)]'
                    : isScrolled
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      : 'text-white/90 hover:text-white hover:bg-white/10'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {/* Club color indicator */}
                <span
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                    isActive ? 'scale-100 opacity-100' : 'scale-0 opacity-0 group-hover:scale-100 group-hover:opacity-100'
                  }`}
                  style={{ backgroundColor: identity.colors.accent }}
                />
                <span className="relative z-10 whitespace-nowrap tracking-wide uppercase">
                  {club.label}
                </span>
                {/* World Cup stars for Argentina */}
                {club.id === 'argentina' && (
                  <span className="text-[10px] text-amber-300 tracking-widest font-black ml-1">★★★</span>
                )}
              </NavLink>

              {/* Hover tooltip with club crest */}
              <div
                className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-56 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 pointer-events-none z-50"
                style={{
                  transformOrigin: 'center bottom',
                }}
              >
                <div
                  className="rounded-xl bg-white/95 backdrop-blur-md border border-slate-200/50 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.25)] p-4 text-left"
                  style={{
                    background: `linear-gradient(135deg, ${identity.colors.primary}15, ${identity.colors.secondary}15)`,
                    borderColor: `${identity.colors.accent}40`,
                  }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <img
                      src={identity.crest}
                      alt={`${identity.name} crest`}
                      className="w-10 h-10 object-contain"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                    <div>
                      <p className="font-black text-xs tracking-widest uppercase text-slate-900">{identity.name}</p>
                      <p className="text-[10px] text-slate-500">{identity.nickname}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    {identity.name === 'Inter Miami CF'
                      ? 'Founded 2018 · Chase Stadium · The Herons'
                      : `${identity.name === 'FC Barcelona' ? 'Founded 1899' : identity.name === 'Paris Saint-Germain' ? 'Founded 1970' : 'Founded 1893'} · ${identity.stadium} · ${identity.nickname}`}
                  </p>
                </div>
                <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-0 h-0 border-6 border-t-white/95 border-transparent" />
              </div>
            </div>
          );
        })}
      </nav>

      {/* Zone 3: Mobile Menu Button + G.O.A.T Button */}
      <div className="flex items-center gap-3">
        {/* Mobile Menu Button */}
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

        {/* G.O.A.T Button - scrolls to top on home, or navigates to home */}
        <NavLink
          to="/"
          className="group relative overflow-hidden px-5 sm:px-6 py-2.5 rounded-full font-bold cursor-pointer transition-all duration-500 ease-out active:scale-[0.97] hover:scale-[1.03] bg-white hidden sm:inline-flex"
          style={{
            boxShadow:
              '0 0 0 1px rgba(251,191,36,0.6), 0 0 0 3px rgba(255,255,255,0.9), 0 0 0 4px rgba(251,191,36,0.3), 0 10px 28px -8px rgba(11,27,46,0.35), inset 0 -2px 4px rgba(11,27,46,0.06), inset 0 1px 0 rgba(255,255,255,1)',
          }}
          title="View Lionel Messi G.O.A.T Legacy"
          onClick={(e) => {
            if (location.pathname === '/') {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            setIsMobileMenuOpen(false);
          }}
        >
          {/* Soft Gold Ambient Glow on Hover */}
          <div
            className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-full"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(251,191,36,0.18) 0%, transparent 70%)',
            }}
          />

          {/* Button Content */}
          <div className="relative z-10 flex items-center gap-2">
            {/* Mini 3D GOAT Emblem */}
            <img
              src={publicAsset('images/goat_emblem.webp')}
              alt="GOAT"
              referrerPolicy="no-referrer"
              className="w-4 h-4 object-contain group-hover:rotate-12 transition-transform duration-500"
              width={16}
              height={16}
              decoding="async"
            />

            <span className="tracking-[0.22em] uppercase font-black text-[11px] sm:text-xs font-display text-slate-900">
              The G.O.A.T
            </span>

            {/* Sol de Mayo Golden Star */}
            <span className="text-amber-500 font-black text-[10px]">★</span>
          </div>
        </NavLink>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <>
          <div className="md:hidden fixed inset-0 z-[45] bg-black/50 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />

          <div id="mobile-club-menu" className="md:hidden fixed inset-y-0 right-0 z-[46] w-[85vw] max-w-sm bg-white shadow-[0_0_40px_rgba(0,0,0,0.3)] animate-slide-in-right overflow-y-auto">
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
                        ? 'bg-gradient-to-r from-amber-50 to-white shadow-[0_4px_16px_-4px_rgba(251,191,36,0.3)]'
                        : 'hover:bg-slate-50'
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
                      <p className={`text-sm tracking-widest uppercase ${isActive ? 'text-slate-900' : 'text-slate-600'}`}>
                        {club.label}
                      </p>
                      <p className="text-[10px] text-slate-400">{identity.nickname}</p>
                    </div>
                    {club.id === 'argentina' && (
                      <span className="text-amber-400 text-xs font-black">★★★</span>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div className="mt-8 pt-6 border-t border-slate-200">
              <NavLink
                to="/"
                className="flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-black text-sm tracking-widest uppercase bg-white text-slate-900 shadow-[0_4px_16px_-4px_rgba(251,191,36,0.3)] hover:shadow-[0_8px_24px_-4px_rgba(251,191,36,0.4)] transition-all duration-300 border border-amber-200"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <img
                  src={publicAsset('images/goat_emblem.webp')}
                  alt="GOAT"
                  className="w-5 h-5"
                />
                The G.O.A.T Legacy
                <span className="text-amber-500">★</span>
              </NavLink>
            </div>
          </div>
        </div>
      </>)}
        </div>
      </header>
    </>
  );
};