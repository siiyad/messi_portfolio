import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { CLUB_IDENTITIES } from '@/src/data/messi';

const CITIES = [
  { name: 'Rosario', year: '1987', note: 'Born' },
  { name: 'Barcelona', year: '2004', note: 'The Rise' },
  { name: 'Paris', year: '2021', note: 'New Chapter' },
  { name: 'Miami', year: '2023', note: 'Legacy' },
];

export const Footer: React.FC = () => {
  const location = useLocation();
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const pathRef = useRef<HTMLDivElement>(null);
  const pathLineRef = useRef<HTMLDivElement>(null);
  const returnStripRef = useRef<HTMLButtonElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);

  const [hoveredReturn, setHoveredReturn] = useState(false);
  const [hoveredCity, setHoveredCity] = useState<number | null>(null);

  // Detect current club from URL
  const getCurrentClub = () => {
    const path = location.pathname;
    if (path === '/' || path === '/argentina') return 'argentina';
    if (path === '/barcelona') return 'barcelona';
    if (path === '/psg') return 'psg';
    if (path === '/inter-miami') return 'inter-miami';
    return 'argentina';
  };

  const currentClub = getCurrentClub();
  const clubIdentity = CLUB_IDENTITIES[currentClub];

  // Footer entrance animations
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    let observer: IntersectionObserver | null = null;
    let ctx: gsap.Context | null = null;

    ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });

      // 1. "MESSI" wordmark fade in
      if (wordmarkRef.current) {
        tl.fromTo(
          wordmarkRef.current,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.2,
            ease: 'power3.out',
          },
          0
        );
      }

      // 2. Tagline word reveal
      if (taglineRef.current) {
        const tagEl = taglineRef.current;
        const tagText = tagEl.textContent ?? '';
        tagEl.innerHTML = tagText
          .split(' ')
          .map(
            (w) =>
              `<span class="inline-block overflow-hidden align-bottom"><span class="inline-block footer-tag-word">${w}&nbsp;</span></span>`
          )
          .join('');

        const words = tagEl.querySelectorAll('.footer-tag-word');
        gsap.set(words, { yPercent: 100, opacity: 0 });

        tl.fromTo(
          words,
          { yPercent: 100, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.05,
            ease: 'power3.out',
          },
          0.4
        );
      }

      // 3. Path rail draws + stops fade in
      if (pathLineRef.current) {
        tl.fromTo(
          pathLineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            transformOrigin: 'left center',
            duration: 1.2,
            ease: 'power3.inOut',
          },
          0.8
        );
      }

      if (pathRef.current) {
        tl.fromTo(
          pathRef.current.querySelectorAll('.path-stop'),
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.1,
            ease: 'power3.out',
          },
          1.0
        );
      }

      // 4. Return strip
      if (returnStripRef.current) {
        tl.fromTo(
          returnStripRef.current,
          { y: 30, scale: 0.96, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 1,
            ease: 'power3.out',
          },
          1.2
        );
      }

      // 5. Bottom bar
      if (bottomBarRef.current) {
        tl.fromTo(
          bottomBarRef.current.children,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.1,
            ease: 'power3.out',
          },
          1.4
        );
      }

      // Play once, the first time the footer is visible.
      if (typeof IntersectionObserver === 'undefined') {
        tl.play();
        return;
      }

      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          tl.play();
          observer?.disconnect();
          observer = null;
        },
        { threshold: 0.1, rootMargin: '0px 0px -8% 0px' }
      );
      observer.observe(footer);
    }, footerRef);

    return () => {
      observer?.disconnect();
      ctx?.revert();
    };
  }, []);

  // Cursor-following gold hairline
  useEffect(() => {
    const el = footerRef.current;
    const line = footerRef.current?.querySelector('.cursor-line');
    if (!el || !line) return;

    const handleMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const y = e.clientY - rect.top;
      gsap.to(line, { y, duration: 0.5, ease: 'power2.out' });
    };
    const handleEnter = () => {
      gsap.to(line, { opacity: 0.5, duration: 0.3 });
    };
    const handleLeave = () => {
      gsap.to(line, { opacity: 0, duration: 0.3 });
    };

    el.addEventListener('mousemove', handleMove);
    el.addEventListener('mouseenter', handleEnter);
    el.addEventListener('mouseleave', handleLeave);
    return () => {
      el.removeEventListener('mousemove', handleMove);
      el.removeEventListener('mouseenter', handleEnter);
      el.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  // Path pulse on stop hover
  useEffect(() => {
    const pulse = footerRef.current?.querySelector('.path-pulse');
    if (!pulse) return;

    if (hoveredCity === null) {
      gsap.to(pulse, { opacity: 0, duration: 0.3 });
      return;
    }

    gsap.set(pulse, { left: '0%', opacity: 1 });
    const tween = gsap.to(pulse, {
      left: '100%',
      duration: 1.5,
      ease: 'power2.inOut',
      repeat: -1,
      repeatDelay: 0.4,
    });

    return () => {
      tween.kill();
    };
  }, [hoveredCity]);

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Footer uses dark theme
  const ink = '#fafafa';
  const inkSoft = 'rgba(250, 250, 250, 0.7)';

  return (
    <footer
      ref={footerRef}
      className="relative w-full pt-20 lg:pt-28 pb-10 overflow-hidden"
      style={{ backgroundColor: '#1a1a2e' }}
    >
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute inset-0 bg-grain-dark opacity-[0.04]" />
        <div
          className="absolute -top-[20%] left-1/2 -translate-x-1/2 w-[90vw] h-[50vw] max-w-[1400px] rounded-full blur-[130px]"
          style={{ background: `radial-gradient(circle, ${clubIdentity.colors.accent}12 0%, transparent 65%)` }}
        />
        <div
          className="absolute top-[30%] left-1/2 -translate-x-1/2 w-[60vw] h-[40vw] max-w-[900px] rounded-full blur-[100px]"
          style={{ background: `radial-gradient(circle, ${clubIdentity.colors.accent}08 0%, transparent 60%)` }}
        />
      </div>

      {/* Cursor-following hairline */}
      <div
        className="cursor-line pointer-events-none absolute left-0 right-0 h-[1px] z-0 opacity-0"
        style={{
          background: 'linear-gradient(90deg, transparent, #d4a574, transparent)',
          top: 0,
        }}
      />

      {/* Gold hairline top */}
      <div className="absolute top-0 left-0 right-0 h-[1px]" style={{ background: 'linear-gradient(to right, transparent, #d4a574, transparent)' }} />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6">
        {/* Wordmark — MESSI */}
        <div
          ref={wordmarkRef}
          className="relative flex justify-center mb-10 cursor-default select-none"
        >
          <h2
            className="font-display font-black tracking-tighter leading-[0.85]"
            style={{
              fontSize: 'clamp(4rem, 12vw, 10rem)',
              color: ink,
            }}
          >
            MESSI
          </h2>
        </div>

        {/* Est. line */}
        <div className="flex flex-col items-center gap-2 mb-14">
          <p className="text-[10px] tracking-widest uppercase font-bold" style={{ color: inkSoft }}>
            Est. Rosario · 1987
          </p>
        </div>

        {/* Tagline */}
        <p
          ref={taglineRef}
          className="max-w-2xl mx-auto text-center text-base lg:text-lg leading-relaxed font-light mb-16"
          style={{ color: inkSoft }}
        >
          Two decades. One legend. A story that will never be repeated.
        </p>

        {/* Signature path */}
        <div ref={pathRef} className="relative mb-16">
          <div className="hidden lg:block">
            <div className="relative h-20">
              <div className="absolute top-1/2 left-0 right-0 h-[1px]" style={{ background: 'rgba(212, 165, 116, 0.2)' }} />
              <div
                ref={pathLineRef}
                className="absolute top-1/2 left-0 right-0 h-[1px]"
                style={{ background: 'linear-gradient(to right, #d4a574, #d4a574, #d4a574CC)' }}
              />
              <div
                className="path-pulse pointer-events-none absolute top-1/2 -translate-y-1/2 w-12 h-[2px] rounded-full opacity-0"
                style={{
                  background: 'linear-gradient(90deg, transparent, #d4a574, transparent)',
                  filter: 'blur(0.5px)',
                  boxShadow: '0 0 8px #d4a574',
                }}
              />

              <div className="absolute inset-0 flex items-center justify-between">
                {CITIES.map((city, i) => {
                  const isActive = hoveredCity === i;
                  const isLast = i === CITIES.length - 1;
                  return (
                    <div
                      key={city.name}
                      className="path-stop relative flex flex-col items-center"
                      onMouseEnter={() => setHoveredCity(i)}
                      onMouseLeave={() => setHoveredCity(null)}
                    >
                      <span
                        className="absolute -top-6 text-[9px] tracking-widest uppercase font-bold text-white/60 transition-all duration-300 whitespace-nowrap"
                        style={{
                          opacity: isActive ? 1 : 0.5,
                          transform: isActive ? 'translateY(-3px)' : 'translateY(0)',
                        }}
                      >
                        {city.year}
                      </span>

                      <div className="relative flex items-center justify-center w-3 h-3">
                        <span
                          className={`absolute inset-0 rounded-full ${isActive ? 'animate-ping' : ''}`}
                          style={{ background: '#d4a57433' }}
                        />
                        <span
                          className={`relative rounded-full transition-all duration-300 ${
                            isLast ? 'w-3 h-3' : 'w-2.5 h-2.5'
                          }`}
                          style={{
                            background: '#d4a574',
                            boxShadow: `0 0 ${isLast ? '12px' : '8px'} #d4a574CC`,
                            transform: isActive ? 'scale(1.3)' : 'scale(1)',
                          }}
                        />
                      </div>

                      <span
                        className={`absolute top-5 text-[10px] tracking-widest uppercase font-black whitespace-nowrap transition-all duration-300 ${
                          isLast ? 'font-black' : ''
                        }`}
                        style={{
                          color: isLast ? ink : inkSoft,
                          transform: isActive ? 'translateY(3px)' : 'translateY(0)',
                          letterSpacing: isActive ? '0.5em' : '0.4em',
                        }}
                      >
                        {city.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Mobile fallback */}
          <div className="lg:hidden flex flex-col items-center gap-5">
            {CITIES.map((city, i) => (
              <div
                key={city.name}
                className="flex flex-col items-center gap-1"
                onTouchStart={() => setHoveredCity(i)}
                onTouchEnd={() => setHoveredCity(null)}
              >
                <span className="text-[9px] tracking-widest uppercase font-bold" style={{ color: clubIdentity.colors.accent }}>
                  {city.year}
                </span>
                <span className="text-[10px] tracking-widest uppercase font-black" style={{ color: ink }}>
                  {city.name}
                </span>
                <span className="text-[9px] tracking-widest uppercase font-bold mt-1" style={{ color: inkSoft }}>
                  {city.note}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Return to top */}
      <button
        ref={returnStripRef}
        onClick={handleScrollTop}
        onMouseEnter={() => setHoveredReturn(true)}
        onMouseLeave={() => setHoveredReturn(false)}
        aria-label="Return to top"
        className="group relative w-full flex items-center justify-between px-6 lg:px-10 py-5 lg:py-7 mb-8 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md hover:bg-white/8 transition-colors duration-500 cursor-pointer overflow-hidden"
      >
        <span
          className="pointer-events-none absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            transform: hoveredReturn ? 'translateX(0)' : 'translateX(-101%)',
            background: 'linear-gradient(to right, #d4a5744D, #d4a57433, transparent)',
          }}
        />

        <div className="relative z-10 flex items-center gap-3">
          <span className="relative flex items-center justify-center">
            <span className="absolute w-2 h-2 rounded-full animate-ping opacity-60" style={{ background: '#d4a574' }} />
            <span className="w-2 h-2 rounded-full" style={{ background: '#d4a574' }} />
          </span>
          <span className="text-[10px] tracking-widest uppercase font-black transition-all duration-500 group-hover:tracking-wider" style={{ color: ink }}>
            Return to the beginning
          </span>
        </div>

        <div className="relative z-10 flex items-center gap-2">
          <span className="hidden lg:inline text-[10px] tracking-widest uppercase font-bold" style={{ color: inkSoft }}>
            Top
          </span>
          <span
            className="text-2xl font-black transition-all duration-300 inline-block"
            style={{ color: clubIdentity.colors.accent, transform: hoveredReturn ? 'translateY(-6px)' : 'translateY(0)' }}
          >
            ↑
          </span>
        </div>
      </button>

      {/* Bottom bar */}
      <div
        ref={bottomBarRef}
        className="flex flex-col lg:flex-row items-center justify-between gap-4 pt-6"
        style={{ borderTopColor: '#d4a57433' }}
      >
        <p className="text-[10px] tracking-widest uppercase font-bold text-center lg:text-left transition-all duration-300 hover:tracking-wider cursor-default" style={{ color: inkSoft }}>
          © {new Date().getFullYear()} The Messi Exhibit
        </p>

        <p className="text-[10px] tracking-widest uppercase font-bold text-center lg:text-right transition-all duration-300 hover:tracking-wider cursor-default" style={{ color: inkSoft }}>
          Made with respect · A tribute
        </p>

        <a
          href="/CREDITS.md"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[10px] tracking-widest uppercase font-bold text-center lg:text-right transition-all duration-300 hover:tracking-wider underline underline-dotted underline-offset-4"
          style={{ color: inkSoft }}
        >
          Media credits
        </a>

        {/* Siyad Watermark */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 backdrop-blur-md border transition-all duration-300 hover:bg-white/8 hover:shadow-[0_4px_16px_-4px_rgba(0,0,0,0.3)]" style={{ borderColor: '#d4a57455', boxShadow: '0 0 0 1px #d4a57433' }}>
          <a
            href="https://siiyad.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-[10px] tracking-widest uppercase font-bold transition-colors"
            style={{ color: ink }}
            aria-label="Created by Siyad - Visit siiyad.vercel.app"
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'linear-gradient(to right, #d4a574, #d4a574CC)' }} />
            <span style={{ color: ink }}>Created by Siyad</span>
            <svg className="w-3 h-3 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ stroke: clubIdentity.colors.accent }}>
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;