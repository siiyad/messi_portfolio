import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Crown } from 'lucide-react';
import { publicAsset } from '@/src/lib/assets';

interface HeroSectionProps { }

// Deterministic pseudo-random generator so crown layout is stable across renders
const seededRandom = (seed: number) => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

// The spotlight gradient is the only per-frame paint in the hero, so keep it as
// a single pre-parsed custom property instead of rebuilding three strings.
const MASK_CSS = (x: number, y: number) =>
  `radial-gradient(circle 185px at ${x.toFixed(1)}px ${y.toFixed(1)}px, black 0%, rgba(0,0,0,0.96) 45%, rgba(0,0,0,0.15) 75%, transparent 100%)`;
const HALO_CSS = (x: number, y: number) =>
  `radial-gradient(circle 195px at ${x.toFixed(1)}px ${y.toFixed(1)}px, rgba(254,240,138,0.25) 0%, rgba(104,167,221,0.15) 50%, transparent 100%)`;

export const HeroSection: React.FC<HeroSectionProps> = () => {
  const portraitRef = useRef<HTMLDivElement>(null);
  const maskDivRef = useRef<HTMLDivElement>(null);
  const haloDivRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const [isPositioned, setIsPositioned] = useState(false);

  const currentPosRef = useRef({ x: 0, y: 0 });
  const targetPosRef = useRef({ x: 0, y: 0 });
  // Cached geometry: reading getBoundingClientRect on every pointermove forces a
  // synchronous layout *right after* we wrote styles, which is what made the
  // spotlight stutter. Measure once per resize instead.
  const rectRef = useRef<DOMRect | null>(null);
  const kickRef = useRef<(() => void) | null>(null);
  const visibleRef = useRef(true);

  // 12 crowns instead of 20: same density on screen, 40% fewer composited layers.
  const crowns = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const r1 = seededRandom(i * 1.1 + 1);
      const r2 = seededRandom(i * 2.3 + 7);
      const r3 = seededRandom(i * 3.7 + 13);
      const r4 = seededRandom(i * 5.1 + 19);
      return {
        id: i,
        left: r1 * 100,
        size: 14 + r2 * 18,
        delay: r3 * 12,
        duration: 14 + r4 * 12,
        opacity: 0.3 + r2 * 0.3,
        rotate: (r3 - 0.5) * 60,
        drift: (r1 - 0.5) * 120,
      };
    });
  }, []);

  const applyMask = useCallback((x: number, y: number) => {
    const maskStr = MASK_CSS(x, y);
    if (maskDivRef.current) {
      maskDivRef.current.style.maskImage = maskStr;
      maskDivRef.current.style.webkitMaskImage = maskStr;
    }
    if (haloDivRef.current) {
      haloDivRef.current.style.background = HALO_CSS(x, y);
    }
  }, []);

  // Single rAF loop that only runs while the spotlight is actually moving.
  // Previously it spun forever, even with the hero scrolled out of view.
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

  // Pause the whole effect whenever the hero leaves the viewport.
  useEffect(() => {
    const el = rootRef.current;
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

  // Measure the portrait once, then only on resize — never per pointer event.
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

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const rect = rectRef.current;
    if (!rect) return;
    targetPosRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    kickRef.current?.();
  }, []);

  return (
    <div
      ref={rootRef}
      onPointerMove={handlePointerMove}
      className="relative flex-1 w-full flex flex-col justify-between overflow-hidden select-none cursor-default"
    >
      {/* ============================================================ */}
      {/* 0. FALLING CROWNS — ambient atmosphere (z-5)                 */}
      {/* ============================================================ */}
      <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
        {crowns.map((c) => (
          <div
            key={c.id}
            className="absolute top-0"
            style={{
              left: `${c.left}%`,
              opacity: c.opacity,
              animation: `crown-fall ${c.duration}s linear ${c.delay}s infinite`,
              ['--crown-drift' as any]: `${c.drift}px`,
              ['--crown-rotate' as any]: `${c.rotate}deg`,
            }}
          >
            {/* Glow as a painted gradient instead of a per-frame drop-shadow filter */}
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
              style={{
                width: c.size * 3,
                height: c.size * 3,
                background:
                  'radial-gradient(circle, rgba(251,191,36,0.55) 0%, rgba(251,191,36,0.18) 45%, transparent 72%)',
              }}
            />
            <Crown
              className="relative fill-amber-300 text-amber-400"
              style={{ width: `${c.size}px`, height: `${c.size}px` }}
              strokeWidth={1.5}
            />
          </div>
        ))}
      </div>

      {/* ============================================================ */}
      {/* 1. ANIMATED MOVING MARQUEE                                   */}
      {/* ============================================================ */}
      <div className="absolute inset-x-0 top-[42%] sm:top-[45%] md:top-[48%] -translate-y-1/2 z-10 pointer-events-none flex flex-col gap-2 overflow-hidden select-none">
        <div className="overflow-hidden whitespace-nowrap opacity-40">
          <div
            className="animate-marquee-reverse flex items-center gap-8 text-xs sm:text-sm font-bold tracking-[0.25em] text-white/90 uppercase font-mono"
            style={{ animationDuration: '35s' }}
          >
            {[...Array(6)].map((_, i) => (
              <span key={i} className="flex items-center gap-6">
                <span>WORLD CHAMPION</span>
                <span className="text-amber-300">★</span>
                <span>ARGENTINA #10</span>
                <span className="text-amber-300">★</span>
                <span>G.O.A.T</span>
                <span className="text-amber-300">★</span>
                <span>8x BALLON D'OR</span>
                <span className="text-amber-300">★</span>
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-hidden whitespace-nowrap py-2 sm:py-4">
          <div
            className="animate-marquee flex items-center"
            style={{ animationDuration: '45s' }}
          >
            {[...Array(4)].map((_, idx) => (
              <div key={idx} className="flex items-center shrink-0">
                <span
                  className="font-display font-black tracking-tighter text-white uppercase leading-none whitespace-nowrap select-none animate-text-glow"
                  style={{ fontSize: 'clamp(4rem, 9vw, 11rem)' }}
                >
                  LIONEL ANDRES MESSI
                </span>

                <div className="relative inline-flex items-center justify-center mx-6 sm:mx-10 md:mx-12 shrink-0">
                  <div
                    className="absolute inset-0 -m-6 rounded-full pointer-events-none animate-goat-glow"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(245,158,11,0.55) 0%, rgba(245,158,11,0.14) 45%, transparent 70%)',
                    }}
                  />
                  <img
                    src={publicAsset('images/goat_emblem.webp')}
                    alt="GOAT Greatest Of All Time emblem"
                    width={1024}
                    height={1024}
                    decoding="async"
                    className="relative w-16 h-16 sm:w-22 sm:h-22 md:w-28 md:h-28 lg:w-32 lg:h-32 object-contain animate-goat-gleam select-none pointer-events-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. CENTRAL PORTRAIT                                           */}
      {/* ============================================================ */}
      <div className="relative z-20 flex-1 flex items-center justify-center pointer-events-none">
        <div
          ref={portraitRef}
          className="relative w-[820px] sm:w-[1040px] md:w-[1280px] lg:w-[1480px] xl:w-[1680px]
          2xl:w-[1860px] h-[90vh] sm:h-[93vh] md:h-[95vh] lg:h-[98vh]
           xl:h-[100vh] flex items-center justify-center pointer-events-auto -translate-y-[8%]"
        >
          <img
            src={publicAsset('images/hero_silhouette.webp')}
            alt="Lionel Messi raising both hands celebration silhouette"
            width={640}
            height={857}
            decoding="async"
            className="absolute inset-0 w-full h-full object-contain object-center pointer-events-none select-none"
          />

          <div
            ref={maskDivRef}
            className={`absolute inset-0 w-full h-full pointer-events-none select-none transition-opacity duration-300 ${isPositioned ? 'opacity-100' : 'opacity-0'
              }`}
            style={{
              WebkitMaskImage: 'radial-gradient(circle 185px at 0px 0px, transparent 0%, transparent 100%)',
              maskImage: 'radial-gradient(circle 185px at 0px 0px, transparent 0%, transparent 100%)',
            }}
          >
            <img
              src={publicAsset('images/hero_portrait.webp')}
              alt="Lionel Messi in Argentina jersey celebrating with raised hands"
              width={896}
              height={1200}
              decoding="async"
              fetchPriority="high"
              className="w-full h-full object-contain object-center select-none"
            />

            <div
              ref={haloDivRef}
              className="absolute inset-0 pointer-events-none mix-blend-screen opacity-60"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
