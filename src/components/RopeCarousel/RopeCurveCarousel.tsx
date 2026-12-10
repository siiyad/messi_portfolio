import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { CarouselItem, RopeConfig } from './types';
import { getRopePoint } from './ropeMath';
import { RopePath } from './RopePath';
import { CarouselCard } from './CarouselCard';

interface RopeCurveCarouselProps {
  items: CarouselItem[];
  config: RopeConfig;
  onItemSelect: (item: CarouselItem) => void;
  onConfigChange?: (newConfig: Partial<RopeConfig>) => void;
}

export const RopeCurveCarousel: React.FC<RopeCurveCarouselProps> = ({
  items,
  config,
  onItemSelect,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 1400, height: 700 });

  // Continuous scroll offset in pixels
  const scrollOffsetRef = useRef<number>(0);

  // Cards are positioned by writing transforms straight to the DOM inside the
  // rAF loop. This component used to bump a state counter every frame, which
  // re-rendered every card (images, SVG clothespins, shadows) 60x/second - the
  // main source of the lag and of the tab crashing on lower-end devices.
  const cardNodesRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const [slotRange, setSlotRange] = useState({ min: -8, max: 8 });

  // Dragging state
  const isDraggingRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragStartOffsetRef = useRef<number>(0);
  const dragVelocityRef = useRef<number>(0);
  const lastPointerXRef = useRef<number>(0);
  const lastPointerTimeRef = useRef<number>(0);

  // Hover state (pause or slow down auto-scroll when inspecting a card)
  const isCardHoveredRef = useRef<boolean>(false);

  // Animation lifecycle
  const rafRef = useRef<number>(0);
  const loopRef = useRef<(now: number) => void>(() => { });
  const lastTimeRef = useRef<number>(0);
  const inViewRef = useRef<boolean>(true);

  // Resize listener
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize, { passive: true });
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Listen for manual step events from navigation controls
  useEffect(() => {
    const handleStepEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{ delta: number }>;
      if (customEvent.detail && typeof customEvent.detail.delta === 'number') {
        dragVelocityRef.current = customEvent.detail.delta / 12;
      }
    };
    window.addEventListener('rope-step', handleStepEvent);
    return () => window.removeEventListener('rope-step', handleStepEvent);
  }, []);

  // Responsive card dimensions based on screen width
  const { cardWidth, cardHeight, cardGap } = useMemo(() => {
    const w = dimensions.width;
    if (w < 640) {
      return { cardWidth: 250, cardHeight: 350, cardGap: 300 };
    } else if (w < 1024) {
      return { cardWidth: 270, cardHeight: 380, cardGap: 330 };
    } else {
      return { cardWidth: config.cardWidth, cardHeight: config.cardHeight, cardGap: config.cardGap };
    }
  }, [dimensions.width, config.cardWidth, config.cardHeight, config.cardGap]);

  // Responsive rope height.
  // On a tall phone screen the rope sat so close to the top that the cards
  // hung in the upper third and left a large empty band underneath. Lowering
  // the rope on small screens keeps the hanging cards visually centred.
  const ropeY = useMemo(() => {
    const w = dimensions.width;
    if (w < 640) return config.ropeY + 110;
    if (w < 1024) return config.ropeY + 50;
    return config.ropeY;
  }, [dimensions.width, config.ropeY]);

  // Latest values without re-creating the loop on every render
  const geoRef = useRef({ cardWidth, cardHeight, cardGap, width: dimensions.width, sag: config.sag, ropeY, speed: config.speed, pauseOnHover: config.pauseOnHover });
  geoRef.current = {
    cardWidth,
    cardHeight,
    cardGap,
    width: dimensions.width,
    sag: config.sag,
    ropeY,
    speed: config.speed,
    pauseOnHover: config.pauseOnHover,
  };

  // Write the rope position of every mounted card directly to the DOM.
  const positionCards = useCallback(() => {
    const { cardWidth: w, width: W, sag, ropeY } = geoRef.current;
    const offset = scrollOffsetRef.current;
    const nodes = cardNodesRef.current;

    nodes.forEach((el, slot) => {
      const x = slot * geoRef.current.cardGap + offset;
      const { y, angleDeg } = getRopePoint(x, W, sag, ropeY);
      el.style.transform = `translate3d(${(x - w / 2).toFixed(2)}px, ${(y - 18).toFixed(2)}px, 0) rotate(${angleDeg.toFixed(3)}deg)`;
    });
  }, []);

  const start = useCallback(() => {
    if (rafRef.current || !inViewRef.current) return;
    lastTimeRef.current = performance.now();
    rafRef.current = requestAnimationFrame((t) => loopRef.current(t));
  }, []);

  const stop = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
  }, []);

  // Main animation loop
  useEffect(() => {
    let lastRange = { min: Number.NaN, max: Number.NaN };

    const loop = (currentTime: number) => {
      rafRef.current = 0;
      const dt = Math.min((currentTime - lastTimeRef.current) / 1000, 0.1);
      lastTimeRef.current = currentTime;

      if (!isDraggingRef.current) {
        if (Math.abs(dragVelocityRef.current) > 0.05) {
          scrollOffsetRef.current += dragVelocityRef.current * dt * 60;
          dragVelocityRef.current *= Math.pow(0.92, dt * 60);
        } else {
          dragVelocityRef.current = 0;
          const { speed, pauseOnHover } = geoRef.current;
          if (speed !== 0) {
            const currentSpeed = isCardHoveredRef.current && pauseOnHover ? 0 : speed;
            scrollOffsetRef.current -= currentSpeed * (dt * 60);
          }
        }
      }

      const { cardWidth: w, cardGap, width: W } = geoRef.current;
      const offset = scrollOffsetRef.current;
      const buffer = w * 1.5;
      const min = Math.floor((-buffer - offset) / cardGap);
      const max = Math.ceil((W + buffer - offset) / cardGap);

      positionCards();

      // Only touch React when the window of rendered slots actually changes
      // (roughly once per card-gap scrolled), not on every frame.
      if (min !== lastRange.min || max !== lastRange.max) {
        lastRange = { min, max };
        setSlotRange({ min, max });
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    loopRef.current = loop;
    start();

    return () => {
      stop();
      loopRef.current = () => { };
    };
  }, [positionCards, start, stop]);

  // Stop all work while the carousel is scrolled out of view.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          start();
        } else {
          stop();
        }
      },
      { rootMargin: '150px 0px' }
    );
    io.observe(el);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [start, stop]);

  // Reposition immediately whenever size/config changes
  useEffect(() => {
    positionCards();
  }, [positionCards, cardWidth, cardGap, dimensions.width, config.sag, ropeY, slotRange]);

  // Pointer drag event handlers for mouse and touch
  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return;
    isDraggingRef.current = true;
    dragStartXRef.current = e.clientX;
    dragStartOffsetRef.current = scrollOffsetRef.current;
    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = performance.now();
    dragVelocityRef.current = 0;
    // Use currentTarget for pointer capture; wrap in try/catch for synthetic events
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId);
    } catch {}
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const now = performance.now();
    const dt = Math.max((now - lastPointerTimeRef.current) / 1000, 0.001);
    const deltaX = e.clientX - lastPointerXRef.current;

    dragVelocityRef.current = (deltaX / dt) / 60;

    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = now;

    const totalDrag = e.clientX - dragStartXRef.current;
    scrollOffsetRef.current = dragStartOffsetRef.current + totalDrag;
    positionCards();
  }, [positionCards]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {}
  }, []);

  // Wheel horizontal scroll support
  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (Math.abs(e.deltaX) > 2 || Math.abs(e.deltaY) > 2) {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      scrollOffsetRef.current -= delta * 0.8;
      dragVelocityRef.current = -delta * 0.2;
      positionCards();
    }
  }, [positionCards]);

  const totalItems = items.length;

  const visibleCards = useMemo(() => {
    if (totalItems === 0) return [];
    const cards = [];
    for (let slot = slotRange.min; slot <= slotRange.max; slot++) {
      const itemIndex = ((slot % totalItems) + totalItems) % totalItems;
      cards.push({ slot, item: items[itemIndex] });
    }
    return cards;
  }, [slotRange.min, slotRange.max, totalItems, items]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[580px] overflow-hidden select-none cursor-grab active:cursor-grabbing touch-pan-y"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onWheel={handleWheel}
      style={{ touchAction: 'pan-y' }}
    >
      {/* SVG Hanging Rope Path */}
      <RopePath
        width={dimensions.width}
        height={dimensions.height}
        sag={config.sag}
        ropeBaseY={ropeY}
      />

      {/* Hanging Carousel Cards */}
      <div className="absolute inset-0 pointer-events-auto">
        {visibleCards.map(({ slot, item }) => {
          const x = slot * cardGap + scrollOffsetRef.current;
          const { y, angleDeg } = getRopePoint(x, dimensions.width, config.sag, ropeY);

          return (
            <CarouselCard
              key={`slot-${slot}`}
              item={item}
              x={x}
              y={y}
              baseRotation={angleDeg}
              width={cardWidth}
              height={cardHeight}
              shakeIntensity={config.shakeIntensity}
              onClick={onItemSelect}
              nodeRef={(el) => {
                if (el) cardNodesRef.current.set(slot, el);
                else cardNodesRef.current.delete(slot);
              }}
              onHoverChange={(hovered) => {
                isCardHoveredRef.current = hovered;
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
