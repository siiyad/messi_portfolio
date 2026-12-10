import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CarouselItem, RopeConfig } from './types';
import { Clothespin } from './Clothespin';

interface CarouselCardProps {
  item: CarouselItem;
  x: number;
  y: number;
  baseRotation: number;
  width: number;
  height: number;
  shakeIntensity: RopeConfig['shakeIntensity'];
  onClick: (item: CarouselItem) => void;
  onHoverChange: (isHovered: boolean) => void;
  nodeRef?: (el: HTMLDivElement | null) => void;
}

export const CarouselCard: React.FC<CarouselCardProps> = ({
  item,
  x,
  y,
  baseRotation,
  width,
  height,
  shakeIntensity,
  onClick,
  onHoverChange,
  nodeRef,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [shakeCount, setShakeCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    nodeRef?.(cardRef.current);
  }, [nodeRef]);

  // Lazy-load media when the card enters the viewport vicinity
  useEffect(() => {
    if (isVisible || !cardRef.current) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px 0px' } // start loading 300px before visible
    );
    io.observe(cardRef.current);
    return () => io.disconnect();
  }, []);

  // Map shake intensity to rotation degree amplitude
  const shakeAmp = shakeIntensity === 'subtle' ? 2.5 : shakeIntensity === 'energetic' ? 6.5 : 4.5;

  const handleMouseEnter = () => {
    setIsHovered(true);
    setShakeCount((prev) => prev + 1);
    onHoverChange(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    onHoverChange(false);
  };

  return (
    <div
      ref={cardRef}
      className="absolute select-none cursor-pointer"
      style={{
        width,
        height,
        // Initial transform so the card is correctly positioned on its very
        // first paint. The parent carousel then overwrites this every frame
        // with the live scroll offset. Without it, cards briefly rendered at
        // the top-left corner before the rAF loop ran.
        transform: `translate3d(${x - width / 2}px, ${y - 18}px, 0) rotate(${baseRotation}deg)`,
        // The rotation pivot is pinned exactly at the clothespin jaw
        transformOrigin: '50% 18px',
        zIndex: isHovered ? 40 : 20,
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={() => onClick(item)}
    >
      {/* Wooden Clothespin pinned on top edge */}
      <div
        className="absolute left-1/2 -top-6 -translate-x-1/2 z-30"
        style={{
          transformOrigin: '50% 36px',
        }}
      >
        <Clothespin isHovered={isHovered} />
      </div>

      {/* Hanging Card Container with dynamic shake on hover */}
      <div
        key={`shake-${shakeCount}`}
        className={`relative w-full h-full rounded-[22px] overflow-hidden bg-white shadow-[0_16px_36px_-8px_rgba(0,0,0,0.24),_0_0_0_1px_rgba(0,0,0,0.06)] transition-all duration-300 ${
          isHovered
            ? 'shadow-[0_24px_50px_-10px_rgba(0,0,0,0.32),_0_0_0_1px_rgba(255,255,255,0.2)]'
            : ''
        }`}
        style={{
          transformOrigin: '50% 18px',
          animation: isHovered
            ? `cardWobbleShake 1.4s cubic-bezier(0.36, 0.07, 0.19, 0.97) both`
            : undefined,
          // Custom property for shake amplitude
          ['--shake-amp' as string]: `${shakeAmp}deg`,
        }}
      >
               {/* Card Media
            Images use native lazy loading (no flash, browser-managed).
            Videos are gated behind an IntersectionObserver because a video
            element starts downloading and decoding as soon as it is mounted. */}
        {item.mediaType === 'video' ? (
          isVisible ? (
            <video
              src={item.mediaUrl}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
                isHovered ? 'scale-105' : 'scale-100'
              }`}
            />
          ) : (
            /* Placeholder so a not-yet-loaded card never shows as a black hole */
            <div className="w-full h-full bg-gradient-to-br from-neutral-800 via-neutral-900 to-black flex items-center justify-center">
              <span className="text-[10px] tracking-[0.3em] uppercase text-white/30 font-bold">
                {item.title}
              </span>
            </div>
          )
        ) : (
          <img
            src={item.mediaUrl}
            alt={item.title}
            draggable={false}
            loading="lazy"
            decoding="async"
            className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
              isHovered ? 'scale-105' : 'scale-100'
            }`}
          />
        )}

        {/* Paper texture/gloss sheen overlay */}
        <div
          className="absolute inset-0 pointer-events-none mix-blend-overlay opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 0%, rgba(255,255,255,0.8), transparent 70%)',
          }}
        />

        {/* Clothespin Jaw Indent Shadow on Card */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-4 bg-gradient-to-b from-black/25 to-transparent pointer-events-none" />

        {/* Bottom Text Gradient & Caption Overlay */}
        <div
          className={`absolute inset-x-0 bottom-0 pt-16 pb-6 px-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col justify-end transition-all duration-300 ${
            isHovered
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-2 pointer-events-none'
          }`}
        >
          {item.category && (
            <span className="text-[11px] font-medium tracking-wider uppercase text-white/60 mb-1">
              {item.category}
            </span>
          )}
          <h3 className="text-2xl font-bold tracking-tight text-white leading-tight">
            {item.title}
          </h3>
          <p className="text-sm font-normal text-white/80 mt-1 leading-snug line-clamp-1">
            {item.subtitle}
          </p>
        </div>

        {/* Subtle resting caption indicator (hint before hover) */}
        <div
          className={`absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/35 backdrop-blur-md text-[11px] font-medium text-white/90 transition-opacity duration-200 pointer-events-none ${
            isHovered ? 'opacity-0' : 'opacity-80'
          }`}
        >
          {item.title}
        </div>
      </div>
    </div>
  );
};
