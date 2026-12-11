import React, { useEffect, useRef, useState, useCallback, useMemo, useLayoutEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowDown, Trophy, Medal, Zap, MapPin, Calendar, Target, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRevealOnScroll, useInViewOnce } from '@/src/lib/useReveal';
import { publicAsset } from '@/src/lib/assets';
import { VideoPlayer } from '@/src/components/VideoPlayer';
import { VideoArchive } from '@/src/components/VideoArchive';
import { RopeCarouselSection } from '@/src/components/RopeCarouselSection';
import {
  CLUB_IDENTITIES,
  getAchievementsByClub,
  getSeasonStatsByClub,
  getTotalClubStats,
  CAREER_TIMELINE,
  ROPE_CAROUSEL_ITEMS,
  GALLERY_ITEMS,
  VIDEO_SOURCES,
  SOCIAL_LINKS,
} from '@/src/data/messi';

gsap.registerPlugin(ScrollTrigger);

interface ClubPageBaseProps {
  clubId: 'argentina' | 'barcelona' | 'psg' | 'inter-miami';
  children?: React.ReactNode;
}

export const ClubPageBase: React.FC<ClubPageBaseProps> = ({ clubId, children }) => {
  const identity = CLUB_IDENTITIES[clubId];
  const achievements = getAchievementsByClub(clubId);
  const seasons = getSeasonStatsByClub(clubId);
  const totals = getTotalClubStats(clubId);
  const ropeItems = ROPE_CAROUSEL_ITEMS.filter(i => i.club === clubId);
  const gallery = GALLERY_ITEMS.filter(i => i.club === clubId);
  const videos = VIDEO_SOURCES.filter(v => v.club === clubId);
  const timeline = CAREER_TIMELINE.filter(t => t.club === clubId);

  // Full motion toggle state
  const [fullMotion, setFullMotion] = useState(false);
  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  // Apply full motion preference to document
  useEffect(() => {
    document.documentElement.dataset.fullMotion = fullMotion ? 'true' : 'false';
  }, [fullMotion]);

  // Each chapter gets its own document title so the browser tab, the share
  // preview and the history entry all name the club being visited.
  useEffect(() => {
    const previous = document.title;
    document.title = `${identity.name} — Lionel Messi | The Legacy`;
    return () => {
      document.title = previous;
    };
  }, [identity.name]);

  // Individual section refs
  const heroRef = useRef<HTMLElement>(null);
  const achievementsRef = useRef<HTMLElement>(null);
  const statsRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLElement>(null);
  const galleryRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const [isLoaded, setIsLoaded] = useState(false);

  // Hero spotlight effect
  const portraitRef = useRef<HTMLDivElement>(null);
  const maskDivRef = useRef<HTMLDivElement>(null);
  const haloDivRef = useRef<HTMLDivElement>(null);
  const heroRootRef = useRef<HTMLDivElement>(null);

  const [isPositioned, setIsPositioned] = useState(false);
  const currentPosRef = useRef({ x: 0, y: 0 });
  const targetPosRef = useRef({ x: 0, y: 0 });
  const rectRef = useRef<DOMRect | null>(null);
  const kickRef = useRef<(() => void) | null>(null);
  const visibleRef = useRef(true);

  const maskRadius = () => (typeof window !== 'undefined' && window.innerWidth < 640 ? 120 : 185);

  const MASK_CSS = (x: number, y: number) => {
    const r = maskRadius();
    return `radial-gradient(circle ${r}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, black 0%, rgba(0,0,0,0.96) 45%, rgba(0,0,0,0.15) 75%, transparent 100%)`;
  };
  const HALO_CSS = (x: number, y: number) => {
    const r = maskRadius();
    return `radial-gradient(circle ${r + 10}px at ${x.toFixed(1)}px ${y.toFixed(1)}px, rgba(254,240,138,0.25) 0%, ${identity.colors.primary}33 50%, transparent 100%)`;
  };

  const applyMask = useCallback((x: number, y: number) => {
    const maskStr = MASK_CSS(x, y);
    if (maskDivRef.current) {
      maskDivRef.current.style.maskImage = maskStr;
      maskDivRef.current.style.webkitMaskImage = maskStr;
    }
    if (haloDivRef.current) {
      haloDivRef.current.style.background = HALO_CSS(x, y);
    }
  }, [identity.colors.primary]);

  // Hero accent color based on club
  const accentColor = identity.colors.accent;
  const primaryColor = identity.colors.primary;
  const secondaryColor = identity.colors.secondary;

  // Initialize
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 300);
    return () => clearTimeout(timer);
  }, []);

  // Hero spotlight rAF loop
  useEffect(() => {
    let raf = 0;
    let running = false;
    let lastTime = performance.now();
    const BASE_LERP = 0.35;

    const tick = (now: number) => {
      const delta = Math.min(now - lastTime, 32);
      lastTime = now;

      const lerpFactor = 1 - Math.pow(1 - BASE_LERP, delta / 16.67);
      const dx = targetPosRef.current.x - currentPosRef.current.x;
      const dy = targetPosRef.current.y - currentPosRef.current.y;

      if (Math.abs(dx) > 0.4 || Math.abs(dy) > 0.4) {
        currentPosRef.current = {
          x: currentPosRef.current.x + dx * lerpFactor,
          y: currentPosRef.current.y + dy * lerpFactor,
        };
        applyMask(currentPosRef.current.x, currentPosRef.current.y);
        raf = requestAnimationFrame(tick);
      } else {
        currentPosRef.current = { ...targetPosRef.current };
        applyMask(currentPosRef.current.x, currentPosRef.current.y);
        running = false;
      }
    };

    kickRef.current = () => {
      if (running || !visibleRef.current || document.hidden) return;
      running = true;
      lastTime = performance.now();
      raf = requestAnimationFrame(tick);
    };

    return () => {
      cancelAnimationFrame(raf);
      kickRef.current = null;
      running = false;
    };
  }, [applyMask]);

  // Pause when out of viewport
  useEffect(() => {
    const el = heroRootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Measure portrait once
  useEffect(() => {
    const measure = () => {
      if (!portraitRef.current) return;
      rectRef.current = portraitRef.current.getBoundingClientRect();
      const initial = {
        x: rectRef.current.width * 0.5,
        y: rectRef.current.height * 0.42,
      };

      if (!isPositioned) {
        currentPosRef.current = initial;
        applyMask(initial.x, initial.y);
        setIsPositioned(true);
      }
      targetPosRef.current = initial;
    };

    measure();
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, [isPositioned, applyMask]);

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const rect = rectRef.current;
    if (!rect) return;
    targetPosRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    kickRef.current?.();
  }, []);

  // When the pointer leaves the hero the spotlight eases back to the centre.
  const handlePointerLeave = useCallback(() => {
    const rect = rectRef.current;
    if (!rect) return;
    targetPosRef.current = {
      x: rect.width * 0.5,
      y: rect.height * 0.42,
    };
    kickRef.current?.();
  }, []);

  // Scroll reveals using IntersectionObserver (respects reduced motion)
  useRevealOnScroll(achievementsRef, { selector: '[data-reveal]', stagger: prefersReducedMotion ? 0 : 0.08 });
  useRevealOnScroll(statsRef, { selector: '[data-reveal]', stagger: prefersReducedMotion ? 0 : 0.09 });
  useRevealOnScroll(timelineRef, { selector: '[data-reveal]', stagger: prefersReducedMotion ? 0 : 0.06 });
  useRevealOnScroll(galleryRef, { selector: '[data-reveal]', stagger: prefersReducedMotion ? 0 : 0.07 });
  useRevealOnScroll(videoRef, { selector: '[data-reveal]', stagger: prefersReducedMotion ? 0 : 0.08 });

  // GSAP ScrollTrigger cinematic animations
  useLayoutEffect(() => {
    if (prefersReducedMotion && !fullMotion) return;

    const ctx = gsap.context(() => {
      // 1. Hero backdrop parallax
      const heroBackdrop = heroRef.current?.querySelector('.hero-backdrop');
      if (heroBackdrop) {
        gsap.to(heroBackdrop, {
          yPercent: 30,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }

      // 2. Hero content fade/scale on scroll
      const heroContent = heroRef.current?.querySelector('.hero-content-overlay');
      if (heroContent) {
        gsap.to(heroContent, {
          opacity: 0,
          scale: 0.95,
          y: -50,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }

      // 3. Spotlight intensity fade
      const maskDiv = maskDivRef.current;
      if (maskDiv) {
        gsap.to(maskDiv, {
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'center top',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }

      // 4. Achievements section - pin and stagger
      if (achievementsRef.current) {
        gsap.fromTo(
          achievementsRef.current.querySelectorAll('[data-reveal]'),
          { y: 60, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: achievementsRef.current,
              start: 'top 75%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 5. Statistics - pin section and animate counters
      if (statsRef.current) {
        const statElements = statsRef.current.querySelectorAll('[data-stat-value]');
        statElements.forEach((el: Element, i: number) => {
          const target = parseInt(el.getAttribute('data-stat-target') || '0', 10);
          const suffix = el.getAttribute('data-stat-suffix') || '';
          const obj = { val: 0 };
          
          ScrollTrigger.create({
            trigger: statsRef.current,
            start: 'top 70%',
            onEnter: () => {
              gsap.to(obj, {
                val: target,
                duration: 2,
                delay: i * 0.15,
                ease: 'power2.out',
                onUpdate: () => {
                  el.textContent = Math.round(obj.val).toLocaleString() + suffix;
                },
              });
            },
            once: true,
          });
        });
      }

      // 6. Timeline - draw line and reveal cards
      if (timelineRef.current) {
        const timelineLine = timelineRef.current.querySelector('.timeline-spine');
        if (timelineLine) {
          gsap.fromTo(
            timelineLine,
            { scaleY: 0, transformOrigin: 'top center' },
            {
              scaleY: 1,
              ease: 'power2.out',
              duration: 2,
              scrollTrigger: {
                trigger: timelineRef.current,
                start: 'top 80%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }

        gsap.fromTo(
          timelineRef.current.querySelectorAll('[data-reveal]'),
          { x: (i: number) => i % 2 === 0 ? -60 : 60, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 1,
            stagger: 0.15,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: timelineRef.current,
              start: 'top 75%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 7. Gallery - horizontal scroll parallax
      if (galleryRef.current) {
        const galleryImages = galleryRef.current.querySelectorAll('[data-reveal]');
        gsap.fromTo(
          galleryImages,
          { y: 80, opacity: 0, scale: 0.95 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1.2,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: galleryRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 8. Video section
      if (videoRef.current) {
        gsap.fromTo(
          videoRef.current.querySelectorAll('[data-reveal]'),
          { y: 60, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: videoRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 9. Scroll progress indicator
      if (progressRef.current) {
        gsap.to(progressRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.body,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.5,
          },
        });
      }
    }, heroRootRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, fullMotion, identity.colors.primary, identity.colors.accent, applyMask]);

  // Smooth-scroll to the achievements section. A plain `#hash` link is not
  // used because React Router treats it as a route change instead of an
  // in-page anchor.
  const scrollToAchievements = useCallback(() => {
    const target = achievementsRef.current;
    if (!target) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }, []);

  // Render Hero Section
  const renderHero = () => {
    const portrait = identity.portrait;
    const backdrop = identity.backdrop;
    return (
      <section
        ref={heroRef}
        className="relative w-full h-screen overflow-hidden"
        aria-label={`${identity.name} Hero`}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ background: `linear-gradient(180deg, ${primaryColor} 0%, ${secondaryColor} 100%)` }}
      >
        {/* Scroll progress indicator */}
        <div
          ref={progressRef}
          className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-300 via-amber-500 to-amber-300 origin-left z-50 pointer-events-none"
          style={{ transform: 'scaleX(0)', transformOrigin: 'left top' }}
          aria-hidden="true"
        />

        {/* Club backdrop photo */}
        <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
          <img
            src={backdrop}
            alt=""
            width={1400}
            height={934}
            fetchPriority="high"
            decoding="async"
            className="hero-backdrop absolute inset-0 w-full h-full object-cover opacity-30 animate-hero-drift"
          />
          {/* Dark overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/55 to-black/85" />
        </div>

        {/* Hero Atmosphere - simplified, no excessive floating orbs */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-[50vw] h-[50vw] max-w-[700px] max-h-[700px] rounded-full blur-[70px] animate-sun-radiance" style={{ background: `radial-gradient(circle, ${accentColor}35 0%, ${primaryColor}15 50%, transparent 75%)` }} />
          <div className="absolute inset-0 bg-grain opacity-25 mix-blend-overlay" />
        </div>

      {/* Hero Content Overlay - with class for GSAP */}
      <div className="hero-content-overlay absolute inset-0 z-30 flex flex-col items-center justify-between px-6 pb-12 pt-28 sm:pt-32">
        <div className="w-full max-w-5xl text-center">
          <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-white/30 bg-white/10 backdrop-blur-md mb-8 animate-text-glow">
            <img
              src={identity.crest}
              alt={`${identity.name} crest`}
              width={40}
              height={40}
              decoding="async"
              className="w-6 h-6 sm:w-7 sm:h-7 object-contain drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
            />
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
            <span className="text-[10px] tracking-[0.35em] uppercase font-bold text-white/90">
              {identity.name} Chapter
            </span>
          </div>

          <h1 className="font-display font-black text-5xl sm:text-7xl md:text-8xl lg:text-9xl text-white tracking-tight leading-[0.9] mb-6 drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]">
            <span className="block overflow-hidden hero-title-line">
              <span className="inline-block animate-title-slide-up">THE LEGACY</span>
            </span>
            <span className="block overflow-hidden hero-title-line">
              <span className="inline-block animate-title-slide-up animate-title-slide-up-delay bg-gradient-to-r from-amber-300 via-amber-500 to-amber-300 bg-clip-text text-transparent bg-[length:200%_100%] animate-title-shimmer">OF {identity.shortName}</span>
            </span>
          </h1>

          <div className="flex justify-center mb-8 hero-subtitle">
            <div className="h-[2px] w-32 bg-gradient-to-r from-transparent via-amber-400 to-transparent animate-title-line-grow" />
          </div>

          <p className="max-w-2xl mx-auto text-white/85 text-base sm:text-lg leading-relaxed font-light hero-subtitle drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
            {identity.nickname}. Founded {identity.founded}. {identity.stadium}. The chapter continues.
          </p>

          {/* Stats preview */}
          <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto mt-12 hero-cta">
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
              <p className="font-display font-black text-3xl" style={{ color: accentColor }} data-stat-value data-stat-target={totals.goals} data-stat-suffix="+">{totals.goals.toLocaleString()}+</p>
              <p className="text-[10px] tracking-[0.3em] uppercase font-bold text-white/60 mt-1">Goals</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
              <p className="font-display font-black text-3xl" style={{ color: accentColor }} data-stat-value data-stat-target={totals.appearances} data-stat-suffix="+">{totals.appearances.toLocaleString()}+</p>
              <p className="text-[10px] tracking-[0.3em] uppercase font-bold text-white/60 mt-1">Appearances</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
              <p className="font-display font-black text-3xl" style={{ color: accentColor }} data-stat-value data-stat-target={totals.assists} data-stat-suffix="+">{totals.assists.toLocaleString()}+</p>
              <p className="text-[10px] tracking-[0.3em] uppercase font-bold text-white/60 mt-1">Assists</p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-12 hero-cta">
            <button
              type="button"
              onClick={scrollToAchievements}
              className="group relative overflow-hidden px-8 py-4 rounded-full font-bold cursor-pointer transition-all duration-500 ease-out active:scale-[0.97] hover:scale-[1.03] bg-white"
              style={{
                boxShadow: `0 0 0 1px ${accentColor}99, 0 0 0 3px rgba(255,255,255,0.9), 0 0 0 4px ${accentColor}4D, 0 10px 28px -8px rgba(11,27,46,0.35), inset 0 -2px 4px rgba(11,27,46,0.06), inset 0 1px 0 rgba(255,255,255,1)`,
              }}
            >
              <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-full" style={{ background: `radial-gradient(circle at 50% 50%, ${accentColor}2E 0%, transparent 70%)` }} />
              <div className="relative z-10 flex items-center gap-2.5">
                <img src={publicAsset('images/goat_emblem.webp')} alt="GOAT" className="w-5 h-5 object-contain group-hover:rotate-12 transition-transform duration-500" />
                <span className="tracking-[0.22em] uppercase font-black text-[11px] font-display text-slate-900">Explore Journey</span>
                <ArrowDown className="w-4 h-4 text-slate-900 group-hover:translate-y-1 transition-transform" />
              </div>
            </button>

            {clubId !== 'inter-miami' && (
              <NavLink
                to={clubId === 'argentina' ? '/barcelona' : clubId === 'barcelona' ? '/psg' : '/inter-miami'}
                className="group relative overflow-hidden px-8 py-4 rounded-full font-bold cursor-pointer transition-all duration-500 ease-out active:scale-[0.97] hover:scale-[1.03] bg-transparent border-2 border-white/30 hover:border-white/60 text-white"
              >
                <div className="relative z-10 flex items-center gap-2.5">
                  <span className="tracking-[0.22em] uppercase font-black text-[11px] font-display">{CLUB_IDENTITIES[clubId === 'argentina' ? 'barcelona' : clubId === 'barcelona' ? 'psg' : 'inter-miami'].shortName} Chapter</span>
                  <ArrowDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
                </div>
              </NavLink>
            )}
          </div>
        </div>

        {/* Full Motion Toggle */}
        <div className="absolute bottom-6 left-6 z-30">
          <button
            type="button"
            onClick={() => setFullMotion(!fullMotion)}
            className="group relative px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all duration-300 text-white/80 text-xs tracking-widest uppercase font-medium"
            aria-pressed={fullMotion}
            aria-label={fullMotion ? 'Disable enhanced motion' : 'Enable enhanced motion'}
          >
            <span className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full transition-all ${fullMotion ? 'bg-amber-400' : 'bg-white/40'}`} />
              <span>Enhanced Motion</span>
            </span>
          </button>
        </div>

        {/* Scroll indicator */}
        <div className="flex flex-col items-center gap-2 hero-scroll-indicator">
          <span className="text-[10px] tracking-[0.4em] uppercase font-bold text-white/50">Scroll to begin</span>
          <div className="w-1.5 h-10 relative">
            <div className="absolute inset-0 bg-white/20 rounded-full" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full animate-bounce" style={{ backgroundColor: accentColor, animationDuration: '2s' }} />
          </div>
        </div>
      </div>

      {/* Central Portrait with Spotlight */}
      <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
        <div
          ref={portraitRef}
          className="relative inline-block w-fit max-w-[92vw]"
          style={{
            // Feather the left and right edges so the photograph melts into the
            // backdrop instead of showing up as a pasted rectangle.
            WebkitMaskImage: 'linear-gradient(to right, transparent 0%, #000 13%, #000 87%, transparent 100%)',
            maskImage: 'linear-gradient(to right, transparent 0%, #000 13%, #000 87%, transparent 100%)',
          }}
        >
          <div
            className="relative"
            style={{
              // …and feather the top and bottom. Nested masks intersect, so
              // the portrait fades out on all four sides.
              WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, #000 7%, #000 93%, transparent 100%)',
              maskImage: 'linear-gradient(to bottom, transparent 0%, #000 7%, #000 93%, transparent 100%)',
            }}
          >
            <img
              src={portrait}
              alt={`Lionel Messi in ${identity.name} colours`}
              width={896}
              height={1200}
              decoding="async"
              fetchPriority="high"
              className="block h-[56vh] sm:h-[66vh] lg:h-[80vh] w-auto max-w-[92vw] object-contain object-center select-none"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />

            {/* Soft scrim so the headline always reads clearly over the photo */}
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-slate-950/45 via-slate-950/10 to-slate-950/65" />

            <div
              ref={maskDivRef}
              className={`absolute inset-0 w-full h-full pointer-events-none select-none transition-opacity duration-300 ${isPositioned ? 'opacity-100' : 'opacity-0'}`}
              style={{
                WebkitMaskImage: 'radial-gradient(circle 185px at 0px 0px, transparent 0%, transparent 100%)',
                maskImage: 'radial-gradient(circle 185px at 0px 0px, transparent 0%, transparent 100%)',
              }}
            >
              <img
                src={portrait}
                alt=""
                aria-hidden="true"
                width={896}
                height={1200}
                decoding="async"
                className="w-full h-full object-contain object-center select-none"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />

              <div ref={haloDivRef} className="absolute inset-0 pointer-events-none mix-blend-screen opacity-60" />
            </div>
          </div>
        </div>
      </div>

      {/* Hero Content Overlay */}
      <div className="absolute inset-0 z-30 flex flex-col items-center justify-between px-6 pb-12 pt-28 sm:pt-32">
        <div className="w-full max-w-5xl text-center">
          <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-white/30 bg-white/10 backdrop-blur-md mb-8 animate-text-glow">
            <img
              src={identity.crest}
              alt={`${identity.name} crest`}
              width={40}
              height={40}
              decoding="async"
              className="w-6 h-6 sm:w-7 sm:h-7 object-contain drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]"
            />
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
            <span className="text-[10px] tracking-[0.35em] uppercase font-bold text-white/90">
              {identity.name} Chapter
            </span>
          </div>

          <h1 className="font-display font-black text-5xl sm:text-7xl md:text-8xl lg:text-9xl text-white tracking-tight leading-[0.9] mb-6 drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]">
            <span className="block overflow-hidden hero-title-line">
              <span className="inline-block animate-title-slide-up">THE LEGACY</span>
            </span>
            <span className="block overflow-hidden hero-title-line">
              <span className="inline-block animate-title-slide-up animate-title-slide-up-delay bg-gradient-to-r from-amber-300 via-amber-500 to-amber-300 bg-clip-text text-transparent bg-[length:200%_100%] animate-title-shimmer">OF {identity.shortName}</span>
            </span>
          </h1>

          <div className="flex justify-center mb-8 hero-subtitle">
            <div className="h-[2px] w-32 bg-gradient-to-r from-transparent via-amber-400 to-transparent animate-title-line-grow" />
          </div>

          <p className="max-w-2xl mx-auto text-white/85 text-base sm:text-lg leading-relaxed font-light hero-subtitle drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
            {identity.nickname}. Founded {identity.founded}. {identity.stadium}. The chapter continues.
          </p>

          {/* Stats preview */}
          <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto mt-12 hero-cta">
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
              <p className="font-display font-black text-3xl" style={{ color: accentColor }} data-stat-value data-stat-target={totals.goals} data-stat-suffix="+">{totals.goals.toLocaleString()}+</p>
              <p className="text-[10px] tracking-[0.3em] uppercase font-bold text-white/60 mt-1">Goals</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
              <p className="font-display font-black text-3xl" style={{ color: accentColor }} data-stat-value data-stat-target={totals.appearances} data-stat-suffix="+">{totals.appearances.toLocaleString()}+</p>
              <p className="text-[10px] tracking-[0.3em] uppercase font-bold text-white/60 mt-1">Appearances</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20">
              <p className="font-display font-black text-3xl" style={{ color: accentColor }} data-stat-value data-stat-target={totals.assists} data-stat-suffix="+">{totals.assists.toLocaleString()}+</p>
              <p className="text-[10px] tracking-[0.3em] uppercase font-bold text-white/60 mt-1">Assists</p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-12 hero-cta">
            <button
              type="button"
              onClick={scrollToAchievements}
              className="group relative overflow-hidden px-8 py-4 rounded-full font-bold cursor-pointer transition-all duration-500 ease-out active:scale-[0.97] hover:scale-[1.03] bg-white"
              style={{
                boxShadow: `0 0 0 1px ${accentColor}99, 0 0 0 3px rgba(255,255,255,0.9), 0 0 0 4px ${accentColor}4D, 0 10px 28px -8px rgba(11,27,46,0.35), inset 0 -2px 4px rgba(11,27,46,0.06), inset 0 1px 0 rgba(255,255,255,1)`,
              }}
            >
              <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 rounded-full" style={{ background: `radial-gradient(circle at 50% 50%, ${accentColor}2E 0%, transparent 70%)` }} />
              <div className="relative z-10 flex items-center gap-2.5">
                <img src={publicAsset('images/goat_emblem.webp')} alt="GOAT" className="w-5 h-5 object-contain group-hover:rotate-12 transition-transform duration-500" />
                <span className="tracking-[0.22em] uppercase font-black text-[11px] font-display text-slate-900">Explore Journey</span>
                <ArrowDown className="w-4 h-4 text-slate-900 group-hover:translate-y-1 transition-transform" />
              </div>
            </button>

            {clubId !== 'inter-miami' && (
              <NavLink
                to={clubId === 'argentina' ? '/barcelona' : clubId === 'barcelona' ? '/psg' : '/inter-miami'}
                className="group relative overflow-hidden px-8 py-4 rounded-full font-bold cursor-pointer transition-all duration-500 ease-out active:scale-[0.97] hover:scale-[1.03] bg-transparent border-2 border-white/30 hover:border-white/60 text-white"
              >
                <div className="relative z-10 flex items-center gap-2.5">
                  <span className="tracking-[0.22em] uppercase font-black text-[11px] font-display">{CLUB_IDENTITIES[clubId === 'argentina' ? 'barcelona' : clubId === 'barcelona' ? 'psg' : 'inter-miami'].shortName} Chapter</span>
                  <ArrowDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
                </div>
              </NavLink>
            )}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="flex flex-col items-center gap-2 hero-scroll-indicator">
          <span className="text-[10px] tracking-[0.4em] uppercase font-bold text-white/50">Scroll to begin</span>
          <div className="w-1.5 h-10 relative">
            <div className="absolute inset-0 bg-white/20 rounded-full" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full animate-bounce" style={{ backgroundColor: accentColor, animationDuration: '2s' }} />
          </div>
        </div>
      </div>
    </section>
  );
  }

  // Render Achievements Section
  const renderAchievements = () => (
    <section
      ref={achievementsRef}
      id="achievements"
      className="relative w-full bg-white py-24 sm:py-32 overflow-hidden"
      aria-label={`${identity.name} Achievements`}
    >
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[90vw] h-[90vw] max-w-[1400px] max-h-[1400px] rounded-full blur-[120px]" style={{ background: `radial-gradient(circle, ${primaryColor}12 0%, transparent 65%)` }} />
        <div className="absolute bottom-[10%] left-1/2 -translate-x-1/2 w-[60vw] h-[60vw] max-w-[900px] max-h-[900px] rounded-full blur-[100px]" style={{ background: `radial-gradient(circle, ${accentColor}08 0%, transparent 65%)` }} />
        <div className="absolute inset-0 bg-grain opacity-[0.04]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-200 bg-white/80 backdrop-blur-md mb-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)]">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-pulse" />
            <span className="text-[10px] tracking-[0.35em] uppercase font-bold text-slate-700">Club Honours</span>
          </div>
          <h2 className="font-display font-black text-4xl sm:text-6xl md:text-7xl text-slate-900 tracking-tight leading-[0.95] mb-4">
            {identity.shortName}
            <br />
            <span className="bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 bg-clip-text text-transparent">Glory</span>
          </h2>
          <p className="max-w-xl mx-auto text-slate-500 text-sm sm:text-base leading-relaxed">
            Every major honour from the {identity.name} chapter — trophies, finals and records.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {achievements.map((achievement, i) => (
            <article
              key={achievement.id}
              data-reveal
              className="relative rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 transition-all duration-500 hover:shadow-[0_20px_40px_-12px_rgba(15,23,42,0.15)] hover:border-slate-300 group"
              style={{ transitionDelay: `${i * 50}ms` }}
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${primaryColor}15, ${accentColor}15)`, border: `1px solid ${primaryColor}30` }}>
                  {(achievement.category === 'club' || achievement.category === 'international') && <Trophy className="w-7 h-7" style={{ color: primaryColor }} />}
                  {achievement.category === 'individual' && <Star className="w-7 h-7" style={{ color: accentColor }} />}
                  {achievement.category === 'record' && <Target className="w-7 h-7" style={{ color: '#ef4444' }} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-slate-500">{achievement.competition}</span>
                    {achievement.year && <span className="text-[10px] font-semibold" style={{ color: accentColor }}>{achievement.year}</span>}
                  </div>
                  <h3 className="font-display font-bold text-lg text-slate-900 mb-1">{achievement.description.split('(')[0].trim()}</h3>
                  <p className="text-slate-600 text-sm leading-snug">{achievement.description}</p>
                  {achievement.count && achievement.count > 1 && (
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-[10px] tracking-[0.15em] uppercase font-bold text-slate-500">×{achievement.count}</span>
                      <div className="h-[1px] flex-1 bg-gradient-to-r" style={{ background: `linear-gradient(to right, ${accentColor}, transparent)` }} />
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );

  // Render Stats Section
  const renderStats = () => (
    <section
      ref={statsRef}
      className="relative w-full bg-white"
      aria-label={`${identity.name} Statistics`}
    >
      <div className="relative w-full min-h-screen lg:h-screen flex flex-col items-center justify-center overflow-x-hidden py-20 lg:py-0" style={{ background: `linear-gradient(180deg, ${primaryColor}05 0%, white 50%, ${secondaryColor}05 100%)` }}>
        <div className="pointer-events-none absolute inset-0 z-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[110vw] h-[110vw] max-w-[1600px] max-h-[1600px] rounded-full blur-[130px]" style={{ background: `radial-gradient(circle, ${primaryColor}15 0%, transparent 65%)` }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[55vw] h-[55vw] max-w-[800px] max-h-[800px] rounded-full blur-[100px]" style={{ background: `radial-gradient(circle, ${accentColor}12 0%, transparent 65%)` }} />
          <div className="absolute inset-0 bg-grain opacity-[0.04]" />
        </div>

        <div className="absolute top-0 left-0 right-0 h-[2px] bg-slate-200/50 z-30">
          <div className="h-full origin-left shadow-[0_0_12px_rgba(251,191,36,0.7)]" style={{ transform: 'scaleX(0)', transition: 'transform 100ms linear', background: `linear-gradient(to right, ${accentColor}, ${primaryColor}, ${accentColor})` }} />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 mb-16 sm:mb-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-200 bg-white/80 backdrop-blur-md mb-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)]">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-pulse" />
            <span className="text-[10px] tracking-[0.35em] uppercase font-bold text-slate-700">Club Numbers</span>
          </div>
          <h2 className="font-display font-black text-4xl sm:text-5xl md:text-6xl text-slate-900 tracking-tight leading-[0.95] mb-6">
            {identity.shortName}
            <br />
            <span className="bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 bg-clip-text text-transparent">In Numbers</span>
          </h2>
          <p className="max-w-xl mx-auto text-slate-500 text-sm sm:text-base leading-relaxed">The statistical legacy at {identity.name}.</p>
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-6" style={{ perspective: '1200px' }}>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-5 sm:gap-6 stat-card-tilt">
            {[
              { label: 'Goals', value: totals.goals, suffix: '+', caption: 'Clinical finisher' },
              { label: 'Appearances', value: totals.appearances, suffix: '+', caption: 'Iron durability' },
              { label: 'Assists', value: totals.assists, suffix: '+', caption: 'Visionary creator' },
              { label: 'Seasons', value: seasons.length, suffix: '', caption: 'Years of magic' },
              { label: 'Trophies', value: achievements.filter(a => a.category === 'club' || a.category === 'international').reduce((sum, a) => sum + (a.count || 1), 0), suffix: '', caption: 'Serial winner' },
            ].map((stat, i) => (
              <div
                key={stat.label}
                data-reveal="stat"
                className="relative flex flex-col items-center text-center rounded-2xl border border-slate-200/70 bg-white/70 backdrop-blur-md px-3 sm:px-5 py-6 sm:py-8 reveal reveal-scale"
                style={{ transformStyle: 'preserve-3d', boxShadow: '0 10px 30px -15px rgba(15,23,42,0.12)' }}
              >
                <div className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-500" style={{ opacity: 0, background: `radial-gradient(circle at 50% 0%, ${primaryColor}20, transparent 60%)` }} />
                <div className="relative text-[9px] sm:text-[10px] tracking-[0.3em] sm:tracking-[0.4em] uppercase font-bold text-slate-500 mb-3 sm:mb-4">{stat.label}</div>
                <div className="relative">
                  <span data-stat-value data-stat-target={stat.value} data-stat-suffix={stat.suffix} className="font-display font-black text-3xl sm:text-5xl lg:text-6xl text-slate-900 leading-none tabular-nums inline-block will-change-[filter]">0{stat.suffix}</span>
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 h-[2px] w-[80%]" style={{ background: `linear-gradient(to right, transparent, ${primaryColor}, transparent)` }} />
                </div>
                <div className="mt-4 sm:mt-6 text-[11px] sm:text-sm text-slate-500 max-w-[180px] leading-snug">{stat.caption}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-8 left-0 right-0 hidden lg:flex items-center justify-center gap-4 z-10 pointer-events-none">
          <div className="h-[1px] w-16 bg-gradient-to-r from-transparent to-slate-300" />
          <span className="text-[10px] tracking-[0.4em] uppercase font-bold text-slate-400">Keep Scrolling</span>
          <div className="h-[1px] w-16 bg-gradient-to-l from-transparent to-slate-300" />
        </div>
      </div>
    </section>
  );

  // Render Timeline Section
  const renderTimeline = () => (
    <section
      ref={timelineRef}
      className="relative w-full bg-slate-50 py-24 sm:py-32 overflow-hidden"
      aria-label="Career Timeline"
    >
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-50 via-white to-slate-50" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-200 bg-white/80 backdrop-blur-md mb-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)]">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-pulse" />
            <span className="text-[10px] tracking-[0.35em] uppercase font-bold text-slate-700">Career Timeline</span>
          </div>
          <h2 className="font-display font-black text-4xl sm:text-6xl md:text-7xl text-slate-900 tracking-tight leading-[0.95] mb-4">
            The {identity.shortName}
            <br />
            <span className="bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 bg-clip-text text-transparent">Journey</span>
          </h2>
        </div>

        <div className="relative">
          {/* Centre spine on desktop, a short rail on the left on phones */}
          <div className="timeline-spine absolute left-[27px] sm:left-1/2 top-0 bottom-0 w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-slate-300 to-transparent" />

          {timeline.slice(0, 12).map((event, i) => {
            const eventColor =
              event.type === 'trophy'
                ? accentColor
                : event.type === 'award'
                  ? primaryColor
                  : event.type === 'record'
                    ? '#ef4444'
                    : event.type === 'debut'
                      ? '#22c55e'
                      : '#a855f7';

            const eventIcon = (
              <>
                {event.type === 'trophy' && <Trophy className="w-8 h-8" style={{ color: accentColor }} />}
                {event.type === 'award' && <Medal className="w-8 h-8" style={{ color: primaryColor }} />}
                {event.type === 'record' && <Target className="w-8 h-8 text-red-500" />}
                {event.type === 'milestone' && <Star className="w-8 h-8" style={{ color: accentColor }} />}
                {event.type === 'debut' && <MapPin className="w-8 h-8 text-green-500" />}
                {event.type === 'transfer' && <Zap className="w-8 h-8 text-purple-500" />}
              </>
            );

            return (
              <div
                key={`${event.year}-${i}`}
                data-reveal
                className="relative flex items-start mb-10 sm:mb-12"
                style={{ transitionDelay: `${i * 50}ms` }}
              >
                {/* Phone layout: the marker sits on the rail, inline with the card */}
                <div
                  className="sm:hidden absolute left-0 top-1 w-14 h-14 rounded-full flex items-center justify-center z-10 shadow-[0_4px_14px_-4px_rgba(15,23,42,0.25)]"
                  style={{ background: `linear-gradient(135deg, ${primaryColor}18, ${accentColor}18)`, border: `1px solid ${primaryColor}30` }}
                >
                  {eventIcon}
                </div>

                {/* The card */}
                <div className={`w-full sm:w-1/2 pl-16 sm:pl-0 ${i % 2 === 1 ? 'sm:ml-auto' : ''}`}>
                  <div
                    className={`relative group max-w-[380px] ${i % 2 === 1 ? 'sm:ml-auto sm:text-right' : 'sm:mr-auto'}`}
                  >
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.08)] transition-all duration-300 hover:shadow-[0_20px_40px_-12px_rgba(15,23,42,0.15)]">
                      <div className="flex items-center gap-2 mb-3 sm:justify-start">
                        <span className="text-[10px] tracking-[0.15em] uppercase font-bold px-2 py-1 rounded-full bg-slate-100 text-slate-600">{event.type.toUpperCase()}</span>
                        <span className="text-[10px] font-semibold" style={{ color: accentColor }}>{event.year}</span>
                      </div>
                      <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 mb-2">{event.title}</h3>
                      <p className="text-slate-600 text-sm sm:text-base leading-relaxed">{event.description}</p>
                    </div>
                  </div>
                </div>

                {/* Desktop layout: the icon sits exactly on the spine */}
                <div
                  className="hidden sm:flex absolute left-1/2 -translate-x-1/2 top-0 w-16 h-16 rounded-full items-center justify-center z-10 shadow-[0_6px_20px_-6px_rgba(15,23,42,0.3)]"
                  style={{
                    background: `linear-gradient(135deg, ${primaryColor}15, ${accentColor}15)`,
                    border: `2px solid ${eventColor}66`,
                  }}
                >
                  {eventIcon}
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-8">
          <NavLink to={clubId === 'argentina' ? '/barcelona' : clubId === 'barcelona' ? '/psg' : clubId === 'psg' ? '/inter-miami' : '/'} className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-sm tracking-widest uppercase bg-slate-900 text-white hover:bg-slate-800 transition-colors">
            Continue to {clubId === 'argentina' ? 'Barcelona' : clubId === 'barcelona' ? 'PSG' : clubId === 'psg' ? 'Inter Miami' : 'Argentina'} Chapter
            <ArrowDown className="w-4 h-4" />
          </NavLink>
        </div>
      </div>
    </section>
  );

  // Render Gallery Section
  const renderGallery = () => (
    <section
      ref={galleryRef}
      className="relative w-full bg-white py-12 sm:py-36 overflow-hidden"
      aria-label={`${identity.name} Gallery`}
    >
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[90vw] h-[90vw] max-w-[1400px] max-h-[1400px] rounded-full blur-[120px]" style={{ background: `radial-gradient(circle, ${primaryColor}08 0%, transparent 65%)` }} />
        <div className="absolute bottom-[10%] left-1/2 -translate-x-1/2 w-[60vw] h-[60vw] max-w-[900px] max-h-[900px] rounded-full blur-[100px]" style={{ background: `radial-gradient(circle, ${accentColor}06 0%, transparent 65%)` }} />
        <div className="absolute inset-0 bg-grain opacity-[0.04]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="mb-10 sm:mb-12 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-200 bg-white/80 backdrop-blur-md mb-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)]">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-pulse" />
            <span className="text-[10px] tracking-[0.35em] uppercase font-bold text-slate-700">The Archive</span>
          </div>
          <h2 className="font-display font-black text-5xl sm:text-7xl md:text-8xl text-slate-900 tracking-tight leading-[0.9] mb-8" data-reveal="title">
            <span className="block overflow-hidden"><span className="inline-block animate-title-slide-up">{identity.shortName}</span></span>
            <span className="block overflow-hidden mt-2"><span className="inline-block animate-title-slide-up animate-title-slide-up-delay bg-gradient-to-r from-amber-300 via-amber-500 to-amber-300 bg-clip-text text-transparent bg-[length:200%_100%] animate-title-shimmer">In Frames</span></span>
          </h2>
          <p className="max-w-xl mx-auto text-slate-500 text-sm sm:text-base leading-relaxed">Selected moments from the {identity.shortName} chapter.</p>
        </div>

        <div className="relative z-10">
          <div className="grid grid-cols-6 gap-6 md:gap-8">
            {gallery.map((item, i) => {
              const layout = [
                { col: 'col-span-6 md:col-span-3', offset: 'md:mt-0', aspect: 'aspect-[4/5]', size: 'large' },
                { col: 'col-span-6 md:col-span-3', offset: 'md:mt-20', aspect: 'aspect-[4/5]', size: 'large' },
                { col: 'col-span-6 md:col-span-2', offset: 'md:mt-0', aspect: 'aspect-[3/4]', size: 'medium' },
                { col: 'col-span-6 md:col-span-2', offset: 'md:mt-16', aspect: 'aspect-[3/4]', size: 'medium' },
                { col: 'col-span-6 md:col-span-2', offset: 'md:mt-4', aspect: 'aspect-[3/4]', size: 'medium' },
                { col: 'col-span-6 md:col-span-3', offset: 'md:mt-0', aspect: 'aspect-[4/5]', size: 'large' },
                { col: 'col-span-6 md:col-span-3', offset: 'md:mt-24', aspect: 'aspect-[4/5]', size: 'large' },
              ][i] ?? { col: 'col-span-6 md:col-span-2', offset: '', aspect: 'aspect-[3/4]', size: 'medium' };

              return (
                <div key={item.id} className={`group ${layout.col} ${layout.offset} flex flex-col`}>
                  <div data-reveal="card" className={`relative ${layout.aspect} overflow-hidden rounded-xl border border-slate-200 bg-slate-100 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:shadow-[0_40px_80px_-30px_rgba(15,23,42,0.35)] reveal reveal-scale`}>
                    <img src={item.image} alt={item.title} referrerPolicy="no-referrer" className="w-full h-full object-cover object-center select-none transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]" draggable={false} loading="lazy" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    <div className="pointer-events-none absolute inset-[6px] rounded-lg ring-1 ring-inset ring-amber-200/0 transition-all duration-500 group-hover:ring-amber-300/60" />
                    <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/85 backdrop-blur-md border border-white/40 shadow-[0_4px_12px_-4px_rgba(15,23,42,0.15)] transition-all duration-500 group-hover:bg-slate-900 group-hover:border-slate-900">
                      <span className="text-[10px] tracking-[0.25em] uppercase font-black text-slate-800 transition-colors duration-500 group-hover:text-amber-300">{item.year}</span>
                    </div>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                    <div className="absolute bottom-0 inset-x-0 p-5 text-left translate-y-3 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                      <h3 className="font-display font-bold text-lg text-white leading-tight mb-1">{item.title}</h3>
                      <p className="text-white/70 text-xs leading-snug">{item.achievement}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <div data-reveal="caption" className="h-[1px] flex-1 bg-gradient-to-r from-slate-900 via-slate-400 to-transparent reveal reveal-line" />
                    <span className="text-[10px] tracking-[0.4em] uppercase font-bold text-slate-400">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="mt-2 text-slate-900 text-xs sm:text-sm font-medium tracking-wide">{item.title}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );

  // Render Video Section - Featured Video
  const renderVideo = () => {
    const featured = videos.find((v) => v.kind === 'video') ?? videos[0];
    return (
      <section
        ref={videoRef}
        className="relative w-full bg-white pb-24 sm:pb-32"
        aria-label={`${identity.name} Featured Video`}
      >
        <div className="relative w-full h-[72vh] sm:h-screen overflow-hidden flex items-center justify-center">
          <div className="pointer-events-none absolute inset-0 z-0">
            <div className="absolute inset-0 bg-white" />
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] max-w-[1300px] max-h-[1300px] rounded-full blur-[140px]"
              style={{ background: `radial-gradient(circle, ${primaryColor}10 0%, transparent 65%)` }}
            />
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[55vw] h-[55vw] max-w-[900px] max-h-[900px] rounded-full blur-[110px]"
              style={{ background: `radial-gradient(circle, ${accentColor}07 0%, transparent 65%)` }}
            />
            <div className="absolute inset-0 bg-grain opacity-[0.04]" />
          </div>

          <div className="absolute top-0 left-0 right-0 h-[2px] bg-slate-200 z-40">
            <div
              className="h-full bg-gradient-to-r from-amber-300 via-amber-500 to-amber-300 origin-left shadow-[0_0_12px_rgba(251,191,36,0.6)]"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          {/* The stage matches the clip's native orientation so nothing is cropped. */}
          <div
            className={
              featured?.orientation === 'portrait'
                ? 'relative mx-auto h-[52vh] sm:h-[58vh] lg:h-[66vh] aspect-[9/16] w-auto max-w-[92vw] rounded-[24px] overflow-hidden border border-slate-200 shadow-[0_60px_140px_-40px_rgba(15,23,42,0.35)]'
                : 'relative w-[92vw] max-w-[1400px] aspect-video rounded-[24px] overflow-hidden border border-slate-200 shadow-[0_60px_140px_-40px_rgba(15,23,42,0.35)]'
            }
            style={{ background: '#0b1220' }}
          >
            {featured ? (
              featured.kind === 'video' ? (
                <VideoPlayer
                  key={featured.id}
                  src={featured.src}
                  poster={featured.poster}
                  title={featured.title}
                  className="w-full h-full"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                />
              ) : (
                <img
                  src={featured.src}
                  alt={featured.title}
                  className="w-full h-full object-cover animate-reel-zoom"
                  loading="lazy"
                  decoding="async"
                />
              )
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                No footage for this chapter yet.
              </div>
            )}
          </div>

          {featured && (
            <div className="absolute bottom-6 sm:bottom-10 left-0 right-0 px-6 text-center pointer-events-none z-10">
              <span className="text-[10px] tracking-[0.3em] uppercase font-bold text-amber-600">
                {featured.kind === 'reel' ? 'Photo Reel' : 'Featured Footage'}
              </span>
              <h3 className="font-display font-bold text-lg sm:text-2xl text-slate-900 mt-1">{featured.title}</h3>
            </div>
          )}
        </div>
      </section>
    );
  };

  // Render Video Archive Section
  const renderVideoArchive = () => <VideoArchive clubId={clubId} />;

  // Render Social Links Section
  const renderSocial = () => (
    <section className="relative w-full bg-slate-50 py-16 sm:py-20" aria-label="Official channels">
      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        <p className="text-[10px] tracking-[0.35em] uppercase font-bold text-slate-500 mb-6">
          Follow the official channels
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.platform}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white border border-slate-200 text-slate-700 text-[11px] tracking-[0.2em] uppercase font-bold shadow-[0_4px_16px_-8px_rgba(15,23,42,0.2)] hover:border-slate-400 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-10px_rgba(15,23,42,0.3)] transition-all duration-300"
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
              {link.platform}
            </a>
          ))}
        </div>
      </div>
    </section>
  );

  return (
    <>
      {renderHero()}
      {renderVideo()}
      {renderVideoArchive()}
      {renderAchievements()}
      {renderStats()}
      {renderTimeline()}
      {renderGallery()}
      {renderSocial()}
      <RopeCarouselSection
        items={ropeItems}
        accentColor={accentColor}
        primaryColor={primaryColor}
        clubName={identity.name}
        shortName={identity.shortName}
      />
      {children}
    </>
  );
};
