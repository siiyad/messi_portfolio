import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X, GripHorizontal } from 'lucide-react';
import { RopeCurveCarousel } from './RopeCarousel/RopeCurveCarousel';
import type { RopeConfig, CarouselItem } from './RopeCarousel/types';
import type { RopeCarouselItem } from '@/src/data/messi';

interface RopeCarouselSectionProps {
  items: RopeCarouselItem[];
  accentColor: string;
  primaryColor: string;
  clubName: string;
  shortName: string;
}

const BASE_CONFIG: RopeConfig = {
  sag: 120,
  ropeY: 80,
  cardWidth: 380,
  cardHeight: 520,
  cardGap: 440,
  speed: 0.6,
  shakeIntensity: 'subtle',
  pauseOnHover: true,
  theme: 'framer-clean',
};

/**
 * The hanging-rope carousel — the signature element of the reference design.
 *
 * It is club aware: every club page hangs its own verified photographs on
 * the rope. Clicking a card opens a lightbox with the full-size frame.
 */
export const RopeCarouselSection: React.FC<RopeCarouselSectionProps> = ({
  items,
  accentColor,
  primaryColor,
  clubName,
  shortName,
}) => {
  const [selected, setSelected] = useState<CarouselItem | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const reduceMotion = useMemo(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const config = useMemo<RopeConfig>(
    () => ({ ...BASE_CONFIG, speed: reduceMotion ? 0 : BASE_CONFIG.speed }),
    [reduceMotion]
  );

  const carouselItems = useMemo<CarouselItem[]>(
    () =>
      items.map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: item.subtitle,
        mediaUrl: item.mediaUrl,
        mediaType: item.mediaType,
        category: item.category,
      })),
    [items]
  );

  const openItem = useCallback((item: CarouselItem) => {
    setSelected(item);
  }, []);

  const close = useCallback(() => {
    setSelected(null);
  }, []);

  // Escape closes the lightbox and the page behind it stops scrolling.
  useEffect(() => {
    if (!selected) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [selected, close]);

  if (carouselItems.length === 0) return null;

  return (
    <section
      className="relative w-full bg-slate-50 overflow-hidden"
      aria-label={`${clubName} photo carousel`}
    >
      <div
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: `radial-gradient(120% 80% at 50% 0%, ${primaryColor}14 0%, transparent 60%)`,
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-20 sm:pt-28 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-slate-200 bg-white/80 backdrop-blur-md mb-6 shadow-[0_2px_10px_-4px_rgba(15,23,42,0.08)]">
          <span className="w-1.5 h-1.5 rounded-full bg-slate-900 animate-pulse" />
          <span className="text-[10px] tracking-[0.35em] uppercase font-bold text-slate-700">
            The Memory Line
          </span>
        </div>
        <h2 className="font-display font-black text-4xl sm:text-6xl md:text-7xl text-slate-900 tracking-tight leading-[0.95] mb-5">
          {shortName}
          <br />
          <span
            className="bg-clip-text text-transparent"
            style={{ backgroundImage: `linear-gradient(120deg, ${primaryColor}, ${accentColor})` }}
          >
            On The Rope
          </span>
        </h2>
        <p className="max-w-xl mx-auto text-slate-500 text-sm sm:text-base leading-relaxed">
          Drag the line to move through the {clubName} chapter. Every frame is a verified photograph.
        </p>
        <div className="mt-6 inline-flex items-center gap-2 text-[10px] tracking-[0.3em] uppercase font-bold text-slate-400">
          <GripHorizontal className="w-4 h-4" />
          Drag to explore
        </div>
      </div>

      <div className="relative z-10 h-[560px] sm:h-[680px] lg:h-[720px] mt-6">
        <RopeCurveCarousel items={carouselItems} config={config} onItemSelect={openItem} />
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-10"
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
        >
          <button
            type="button"
            onClick={close}
            className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm cursor-zoom-out"
            aria-label="Close image"
            tabIndex={-1}
          />
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            className="absolute top-5 right-5 z-10 w-12 h-12 rounded-full bg-white/10 border border-white/20 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            aria-label="Close viewer"
          >
            <X className="w-6 h-6 text-white" />
          </button>

          <figure className="relative z-[1] w-full max-w-4xl">
            {selected.mediaType === 'video' ? (
              <video
                src={selected.mediaUrl}
                controls
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                className="w-full max-h-[72vh] rounded-2xl bg-black object-contain"
              />
            ) : (
              <img
                src={selected.mediaUrl}
                alt={selected.title}
                className="w-full max-h-[72vh] object-contain rounded-2xl shadow-[0_40px_120px_-30px_rgba(0,0,0,0.8)]"
              />
            )}
            <figcaption className="mt-5 text-center">
              {selected.category && (
                <span className="text-[10px] tracking-[0.3em] uppercase font-bold" style={{ color: accentColor }}>
                  {selected.category}
                </span>
              )}
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">{selected.title}</h3>
              <p className="text-white/60 text-sm mt-1">{selected.subtitle}</p>
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
};

export default RopeCarouselSection;
