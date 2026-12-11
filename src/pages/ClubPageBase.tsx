import React, { useEffect, useRef, useState, useCallback, useMemo, useLayoutEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { ArrowDown, ChevronLeft, ChevronRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRevealOnScroll } from '@/src/lib/useReveal';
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

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  // Each chapter gets its own document title
  useEffect(() => {
    const previous = document.title;
    document.title = `${identity.name} — Lionel Messi | The Immortal Legacy`;
    return () => {
      document.title = previous;
    };
  }, [identity.name]);

  // Section refs
  const heroRef = useRef<HTMLElement>(null);
  const achievementsRef = useRef<HTMLElement>(null);
  const statsRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLElement>(null);
  const galleryRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const [isLoaded, setIsLoaded] = useState(false);

  // Hero accent colors
  const accentColor = identity.colors.accent;
  const primaryColor = identity.colors.primary;
  const secondaryColor = identity.colors.secondary;

  // Initialize load state
  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 200);
    return () => clearTimeout(timer);
  }, []);

  // Scroll progress indicator
  useLayoutEffect(() => {
    if (prefersReducedMotion) return;
    if (!progressRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(progressRef.current, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.3,
        },
      });
    }, progressRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // GSAP ScrollTrigger animations
  useLayoutEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // 1. Hero backdrop parallax
      const heroBackdrop = heroRef.current?.querySelector('.hero-backdrop');
      if (heroBackdrop) {
        gsap.to(heroBackdrop, {
          yPercent: 20,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }

      // 2. Hero content fade on scroll
      const heroContent = heroRef.current?.querySelector('.hero-content');
      if (heroContent) {
        gsap.to(heroContent, {
          opacity: 0,
          y: -60,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 1,
          },
        });
      }

      // 3. Achievements stagger reveal
      if (achievementsRef.current) {
        gsap.fromTo(
          achievementsRef.current.querySelectorAll('[data-reveal]'),
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: achievementsRef.current,
              start: 'top 75%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 4. Stats counter animation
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
                duration: 1.8,
                delay: i * 0.12,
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

      // 5. Timeline line draw
      if (timelineRef.current) {
        const timelineLine = timelineRef.current.querySelector('.timeline-line');
        if (timelineLine) {
          gsap.fromTo(
            timelineLine,
            { scaleY: 0, transformOrigin: 'top center' },
            {
              scaleY: 1,
              ease: 'power2.out',
              duration: 1.5,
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
          { x: (i: number) => i % 2 === 0 ? -40 : 40, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: timelineRef.current,
              start: 'top 75%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 6. Gallery reveal
      if (galleryRef.current) {
        gsap.fromTo(
          galleryRef.current.querySelectorAll('[data-reveal]'),
          { y: 50, opacity: 0, scale: 0.98 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: galleryRef.current,
              start: 'top 75%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 7. Video section
      if (videoRef.current) {
        gsap.fromTo(
          videoRef.current.querySelectorAll('[data-reveal]'),
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: videoRef.current,
              start: 'top 75%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }

      // 8. Rope carousel
      const ropeSection = document.querySelector('[data-rope-section]');
      if (ropeSection) {
        gsap.fromTo(
          ropeSection.querySelectorAll('[data-reveal]'),
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: ropeSection,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, heroRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, identity.colors.primary, identity.colors.accent]);

  // Smooth scroll to achievements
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
        className="relative w-full min-h-screen overflow-hidden"
        aria-label={`${identity.name} Hero`}
        style={{ background: `linear-gradient(180deg, ${primaryColor} 0%, ${secondaryColor} 100%)` }}
      >
        {/* Scroll progress indicator */}
        <div
          ref={progressRef}
          className="scroll-progress"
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
            className="hero-backdrop hero-parallax absolute inset-0 w-full h-full object-cover opacity-25"
          />
          {/* Gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/70" />
        </div>

        {/* Subtle atmospheric glow */}
        <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] max-w-[800px] max-h-[800px] rounded-full blur-[100px]"
            style={{ background: `radial-gradient(circle, ${accentColor}20 0%, transparent 70%)` }}
          />
          <div className="absolute inset-0 bg-grain opacity-15 mix-blend-overlay" />
        </div>

        {/* Hero Content */}
        <div className="hero-content absolute inset-0 z-20 flex flex-col items-center justify-center px-6 pb-16 pt-24 sm:pt-32 lg:pt-40">
          <div className="w-full max-w-5xl text-center">
            {/* Club badge */}
            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full border mb-8 fade-in-up" style={{ borderColor: `rgba(212, 165, 116, 0.4)`, background: 'rgba(255,255,255,0.05)' }}>
              <img
                src={identity.crest}
                alt={`${identity.name} crest`}
                width={36}
                height={36}
                decoding="async"
                className="w-7 h-7 object-contain drop-shadow-lg"
              />
              <span className="text-[11px] tracking-widest uppercase font-semibold text-white/90">
                {identity.name}
              </span>
            </div>

            {/* Main headline */}
            <h1 className="font-display font-bold text-white tracking-tight leading-[1.05] mb-6 fade-in-up stagger-1 drop-shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
              <span className="block overflow-hidden">
                <span className="inline-block">THE IMMORTAL</span>
              </span>
              <span className="block overflow-hidden">
                <span className="inline-block bg-gradient-to-r from-[#d4a574] to-[#f5e6c8] bg-clip-text text-transparent">LEGACY</span>
              </span>
            </h1>

            {/* Divider */}
            <div className="flex justify-center mb-10 fade-in-up stagger-2">
              <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-[#d4a574] to-transparent" />
            </div>

            {/* Supporting text */}
            <p className="max-w-2xl mx-auto text-white/80 text-base sm:text-lg leading-relaxed font-light fade-in-up stagger-3 drop-shadow-[0_2px_16px_rgba(0,0,0,0.3)]">
              {identity.nickname}. Founded {identity.founded}. {identity.stadium}. A chapter unlike any other.
            </p>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-14 fade-in-up stagger-4">
              <button
                type="button"
                onClick={scrollToAchievements}
                className="btn-primary group relative overflow-hidden"
              >
                <span className="relative z-10 flex items-center gap-2">
                  <span>Begin the Journey</span>
                  <ArrowDown className="w-5 h-5 group-hover:translate-y-1 transition-transform" />
                </span>
              </button>

              {clubId !== 'inter-miami' && (
                <NavLink
                  to={clubId === 'argentina' ? '/barcelona' : clubId === 'barcelona' ? '/psg' : '/inter-miami'}
                  className="btn-secondary"
                >
                  <span className="flex items-center gap-2">
                    <span>{CLUB_IDENTITIES[clubId === 'argentina' ? 'barcelona' : clubId === 'barcelona' ? 'psg' : 'inter-miami'].shortName} Chapter</span>
                    <ArrowDown className="w-5 h-5" />
                  </span>
                </NavLink>
              )}
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="flex flex-col items-center gap-3 fade-in-up stagger-5">
            <span className="text-[10px] tracking-widest uppercase font-medium text-white/50">Scroll to begin</span>
            <div className="w-[1px] h-14 relative">
              <div className="absolute inset-0 bg-white/20 rounded-full" />
              <div className="absolute bottom-0 left-0 right-0 h-3 rounded-full animate-bounce" style={{ backgroundColor: accentColor, animationDuration: '2.5s' }} />
            </div>
          </div>
        </div>

        {/* Central Portrait with subtle mask */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-10 w-full max-w-[600px] px-4 pb-8 pointer-events-none">
          <div className="relative">
            <img
              src={portrait}
              alt={`Lionel Messi in ${identity.name} colours`}
              width={896}
              height={1200}
              decoding="async"
              fetchPriority="high"
              className="block w-full max-w-[500px] mx-auto object-contain drop-shadow-[0_20px_60px_rgba(0,0,0,0.5)]"
              style={{
                maskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)',
              }}
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          </div>
        </div>
      </section>
    );
  };

  // Render Achievements Section
  const renderAchievements = () => (
    <section
      ref={achievementsRef}
      id="achievements"
      className="relative w-full bg-white py-24 lg:py-32"
      aria-label={`${identity.name} Achievements`}
    >
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[80vw] h-[80vw] max-w-[1200px] max-h-[1200px] rounded-full blur-[100px]" style={{ background: `radial-gradient(circle, ${primaryColor}08 0%, transparent 60%)` }} />
        <div className="absolute bottom-[10%] left-1/2 -translate-x-1/2 w-[50vw] h-[50vw] max-w-[800px] max-h-[800px] rounded-full blur-[80px]" style={{ background: `radial-gradient(circle, ${accentColor}06 0%, transparent 60%)` }} />
        <div className="absolute inset-0 bg-grain opacity-[0.02]" />
      </div>

      <div className="relative z-10 section-container">
        <div className="section-header">
          <span className="section-label">Club Honours</span>
          <h2 className="section-title">
            {identity.shortName}
            <br />
            <span className="section-title-accent">Glory</span>
          </h2>
          <p className="section-description">
            Every major honour from the {identity.name} chapter — trophies, finals and records.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {achievements.map((achievement, i) => (
            <article
              key={achievement.id}
              data-reveal
              className="card p-7 lg:p-9"
              style={{ transitionDelay: `${i * 40}ms` }}
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] tracking-widest uppercase font-semibold" style={{ color: accentColor }}>
                    {achievement.competition}
                  </span>
                  {achievement.year && (
                    <span className="text-[11px] font-medium" style={{ color: primaryColor }}>
                      {achievement.year}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-bold text-xl lg:text-2xl leading-tight" style={{ color: '#1a1a2e' }}>
                  {achievement.description.split('(')[0].trim()}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: '#6b6b80' }}>
                  {achievement.description}
                </p>
                {achievement.count && achievement.count > 1 && (
                  <div className="flex items-center gap-3 pt-2 border-t" style={{ borderColor: 'rgba(26,26,46,0.08)' }}>
                    <span className="text-[10px] tracking-widest uppercase font-bold" style={{ color: '#9a9aa8' }}>
                      ×{achievement.count}
                    </span>
                    <div className="flex-1 h-[1px] bg-gradient-to-r" style={{ background: `linear-gradient(to right, ${accentColor}, transparent)` }} />
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );

  // Render Stats Section
  const renderStats = () => {
    const statItems = [
      { label: 'Goals', value: totals.goals, suffix: '+', caption: 'Clinical finisher' },
      { label: 'Appearances', value: totals.appearances, suffix: '+', caption: 'Iron durability' },
      { label: 'Assists', value: totals.assists, suffix: '+', caption: 'Visionary creator' },
      { label: 'Seasons', value: seasons.length, suffix: '', caption: 'Years of magic' },
      { label: 'Trophies', value: achievements.filter(a => a.category === 'club' || a.category === 'international').reduce((sum, a) => sum + (a.count || 1), 0), suffix: '', caption: 'Serial winner' },
    ];

    return (
      <section
        ref={statsRef}
        className="relative w-full bg-white py-24 lg:py-32"
        aria-label={`${identity.name} Statistics`}
      >
        <div className="pointer-events-none absolute inset-0 z-0">
          <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[80vw] h-[80vw] max-w-[1200px] max-h-[1200px] rounded-full blur-[100px]" style={{ background: `radial-gradient(circle, ${primaryColor}08 0%, transparent 60%)` }} />
          <div className="absolute bottom-[10%] left-1/2 -translate-x-1/2 w-[50vw] h-[50vw] max-w-[800px] max-h-[800px] rounded-full blur-[80px]" style={{ background: `radial-gradient(circle, ${accentColor}06 0%, transparent 60%)` }} />
          <div className="absolute inset-0 bg-grain opacity-[0.02]" />
        </div>

        <div className="relative z-10 section-container">
          <div className="section-header">
            <span className="section-label">Club Numbers</span>
            <h2 className="section-title">
              {identity.shortName}
              <br />
              <span className="section-title-accent">In Numbers</span>
            </h2>
            <p className="section-description">The statistical legacy at {identity.name}.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8">
            {statItems.map((stat, i) => (
              <div
                key={stat.label}
                data-reveal="stat"
                className="card p-6 lg:p-8 text-center card-elevate"
                style={{ transitionDelay: `${i * 40}ms` }}
              >
                <span className="stat-number" data-stat-value data-stat-target={stat.value} data-stat-suffix={stat.suffix}>
                  0{stat.suffix}
                </span>
                <div className="stat-label">{stat.label}</div>
                <div className="stat-caption">{stat.caption}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  };

  // Render Timeline Section
  const renderTimeline = () => (
    <section
      ref={timelineRef}
      className="relative w-full bg-[#f5f5f5] py-24 lg:py-32"
      aria-label="Career Timeline"
    >
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute inset-0 bg-grain-dark opacity-[0.03]" />
      </div>

      <div className="relative z-10 section-container">
        <div className="section-header">
          <span className="section-label">Career Timeline</span>
          <h2 className="section-title">
            The {identity.shortName}
            <br />
            <span className="section-title-accent">Journey</span>
          </h2>
        </div>

        <div className="relative max-w-4xl mx-auto">
          {/* Timeline spine */}
          <div className="timeline-line" />

          {timeline.slice(0, 12).map((event, i) => {
            const eventColor =
              event.type === 'trophy' ? accentColor :
              event.type === 'award' ? primaryColor :
              event.type === 'record' ? '#c0392b' :
              event.type === 'debut' ? '#27ae60' :
              event.type === 'transfer' ? '#8e44ad' :
              '#6c5ce7';

            const eventIcon = (
              event.type === 'trophy' ? '★' :
              event.type === 'award' ? '◆' :
              event.type === 'record' ? '■' :
              event.type === 'debut' ? '●' :
              event.type === 'transfer' ? '▲' :
              '◆'
            );

            return (
              <div
                key={`${event.year}-${i}`}
                data-reveal
                className="relative flex items-start gap-8 lg:gap-12 mb-14 lg:mb-16"
                style={{ transitionDelay: `${i * 50}ms` }}
              >
                {/* Timeline dot on spine */}
                <div
                  className="timeline-dot hidden lg:block"
                  style={{ background: eventColor, boxShadow: `0 0 0 4px ${eventColor}33, 0 0 0 2px #fff` }}
                />

                {/* Mobile dot */}
                <div className="lg:hidden flex items-center justify-center w-10 h-10 rounded-full flex-shrink-0" style={{ background: `linear-gradient(135deg, ${primaryColor}20, ${accentColor}20)`, border: `1px solid ${primaryColor}30` }}>
                  <span style={{ color: eventColor }}>{eventIcon}</span>
                </div>

                {/* Timeline card */}
                <div className={`w-full lg:w-1/2 ${i % 2 === 1 ? 'lg:ml-auto lg:text-right' : ''}`}>
                  <div className="card p-6 lg:p-8 card-elevate" style={{ maxWidth: '420px', marginLeft: i % 2 === 1 ? 'auto' : '0' }}>
                    <div className="flex items-center gap-2 mb-3 lg:justify-start lg:justify-end">
                      <span className="text-[10px] tracking-widest uppercase font-bold px-2 py-1 rounded-full bg-white" style={{ color: '#6b6b80', border: '1px solid rgba(26,26,46,0.08)' }}>
                        {event.type.toUpperCase()}
                      </span>
                      <span className="text-[11px] font-semibold" style={{ color: accentColor }}>
                        {event.year}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-lg lg:text-xl" style={{ color: '#1a1a2e' }}>
                      {event.title}
                    </h3>
                    <p className="text-sm lg:text-base leading-relaxed" style={{ color: '#6b6b80' }}>
                      {event.description}
                    </p>
                  </div>
                </div>

                {/* Desktop icon on spine */}
                <div className="hidden lg:flex lg:w-1/2 lg:items-center lg:justify-center">
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center text-xl shadow-lg"
                    style={{
                      background: `linear-gradient(135deg, ${primaryColor}15, ${accentColor}15)`,
                      border: `2px solid ${eventColor}40`,
                      color: eventColor,
                    }}
                  >
                    {eventIcon}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Continue link */}
          {clubId !== 'inter-miami' && (
            <div className="text-center mt-12 fade-in-up">
              <NavLink
                to={clubId === 'argentina' ? '/barcelona' : clubId === 'barcelona' ? '/psg' : '/inter-miami'}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold text-sm tracking-widest uppercase bg-[#1a1a2e] text-white hover:bg-[#2a2a3e] transition-all duration-300"
              >
                Continue to {clubId === 'argentina' ? 'Barcelona' : clubId === 'barcelona' ? 'PSG' : 'Inter Miami'} Chapter
                <ArrowDown className="w-5 h-5" />
              </NavLink>
            </div>
          )}
        </div>
      </div>
    </section>
  );

  // Render Gallery Section
  const renderGallery = () => {
    const layout = [
      { col: 'col-span-6 lg:col-span-6', aspect: 'aspect-[4/5]', size: 'large' },
      { col: 'col-span-6 lg:col-span-3', aspect: 'aspect-[3/4]', size: 'medium' },
      { col: 'col-span-6 lg:col-span-3', aspect: 'aspect-[3/4]', size: 'medium' },
      { col: 'col-span-6 lg:col-span-3', aspect: 'aspect-[16/9]', size: 'wide' },
      { col: 'col-span-6 lg:col-span-3', aspect: 'aspect-[3/4]', size: 'medium' },
      { col: 'col-span-6 lg:col-span-6', aspect: 'aspect-[1/1]', size: 'large' },
    ];

    return (
      <section
        ref={galleryRef}
        className="relative w-full bg-white py-24 lg:py-32"
        aria-label={`${identity.name} Gallery`}
      >
        <div className="pointer-events-none absolute inset-0 z-0">
          <div className="absolute top-[10%] left-1/2 -translate-x-1/2 w-[80vw] h-[80vw] max-w-[1200px] max-h-[1200px] rounded-full blur-[100px]" style={{ background: `radial-gradient(circle, ${primaryColor}06 0%, transparent 60%)` }} />
          <div className="absolute bottom-[10%] left-1/2 -translate-x-1/2 w-[50vw] h-[50vw] max-w-[800px] max-h-[800px] rounded-full blur-[80px]" style={{ background: `radial-gradient(circle, ${accentColor}05 0%, transparent 60%)` }} />
          <div className="absolute inset-0 bg-grain opacity-[0.02]" />
        </div>

        <div className="relative z-10 section-container">
          <div className="section-header">
            <span className="section-label">The Archive</span>
            <h2 className="section-title">
              <span className="block overflow-hidden"><span className="inline-block fade-in-up">{identity.shortName}</span></span>
              <span className="block overflow-hidden mt-2"><span className="inline-block fade-in-up stagger-1">In Frames</span></span>
            </h2>
            <p className="section-description">Selected moments from the {identity.shortName} chapter.</p>
          </div>

          <div className="relative z-10">
            <div className="grid grid-cols-6 gap-6 lg:gap-8">
              {gallery.map((item, i) => {
                const l = layout[i] || layout[0];
                return (
                  <div key={item.id} className={`group ${l.col} flex flex-col`}>
                    <div
                      data-reveal="card"
                      className={`gallery-item ${l.size === 'large' ? 'large' : l.size === 'wide' ? 'wide' : l.size === 'tall' ? 'tall' : ''} card-elevate`}
                    >
                      <img
                        src={item.image}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="gallery-image"
                        loading="lazy"
                        decoding="async"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                      />
                      <div className="gallery-overlay" />
                      <div className="absolute top-4 left-4">
                        <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[10px] tracking-widest uppercase font-bold" style={{ color: '#1a1a2e' }}>
                          {item.year}
                        </span>
                      </div>
                      <div className="gallery-caption">
                        <h3 className="font-display font-bold text-lg lg:text-xl mb-1">{item.title}</h3>
                        <p className="text-white/80 text-sm leading-snug">{item.achievement}</p>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <div className="h-[1px] flex-1 bg-gradient-to-r from-[#1a1a2e] via-[#6b6b80] to-transparent" />
                      <span className="text-[10px] tracking-widest uppercase font-bold" style={{ color: '#9a9aa8' }}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="mt-2 text-sm font-medium tracking-wide" style={{ color: '#1a1a2e' }}>
                      {item.title}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    );
  };

  // Render Video Section - Featured Video
  const renderVideo = () => {
    const featured = videos.find((v) => v.kind === 'video') ?? videos[0];
    if (!featured) return null;

    return (
      <section
        ref={videoRef}
        className="relative w-full bg-white py-24 lg:py-32"
        aria-label={`${identity.name} Featured Video`}
      >
        <div className="pointer-events-none absolute inset-0 z-0">
          <div className="absolute inset-0 bg-white" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] max-w-[1200px] max-h-[1200px] rounded-full blur-[120px]" style={{ background: `radial-gradient(circle, ${primaryColor}08 0%, transparent 65%)` }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[50vw] h-[50vw] max-w-[800px] max-h-[800px] rounded-full blur-[100px]" style={{ background: `radial-gradient(circle, ${accentColor}05 0%, transparent 65%)` }} />
          <div className="absolute inset-0 bg-grain opacity-[0.02]" />
        </div>

        <div className="relative z-10 section-container">
          <div className="section-header">
            <span className="section-label">Featured Footage</span>
            <h2 className="section-title">
              <span className="block overflow-hidden"><span className="inline-block fade-in-up">Cinematic</span></span>
              <span className="block overflow-hidden mt-2"><span className="inline-block fade-in-up stagger-1">Moments</span></span>
            </h2>
            <p className="section-description">Match footage and defining moments from the {identity.shortName} chapter.</p>
          </div>

          <div className="relative z-10">
            <div className={`video-player-wrapper ${featured.orientation === 'portrait' ? 'portrait' : ''} card-elevate`}>
              {featured.kind === 'video' ? (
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
                  className="w-full h-full object-cover image-zoom"
                  loading="lazy"
                  decoding="async"
                />
              )}
            </div>

            {featured && (
              <div className="mt-8 text-center pointer-events-none">
                <span className="text-[10px] tracking-widest uppercase font-bold" style={{ color: accentColor }}>
                  {featured.kind === 'reel' ? 'Photo Reel' : 'Featured Footage'}
                </span>
                <h3 className="font-display font-bold text-xl lg:text-2xl mt-2" style={{ color: '#1a1a2e' }}>
                  {featured.title}
                </h3>
              </div>
            )}
          </div>
        </div>
      </section>
    );
  };

  // Render Video Archive Section
  const renderVideoArchive = () => <VideoArchive clubId={clubId} />;

  // Render Social Links Section
  const renderSocial = () => (
    <section className="relative w-full bg-[#f5f5f5] py-16 lg:py-20" aria-label="Official channels">
      <div className="relative z-10 section-container text-center">
        <p className="text-[10px] tracking-widest uppercase font-bold mb-6" style={{ color: '#9a9aa8' }}>
          Follow the official channels
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {SOCIAL_LINKS.map((link) => (
            <a
              key={link.platform}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
              style={{
                background: '#fff',
                borderColor: 'rgba(26,26,46,0.08)',
                color: '#1a1a2e',
              }}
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
        data-rope-section
      />
      {children}
    </>
  );
};