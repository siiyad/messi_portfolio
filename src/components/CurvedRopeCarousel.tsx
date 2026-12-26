import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { ImageAsset } from '../data/media/images';
import { getRopePoint, generateRopeSvgPath } from '../lib/rope';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';
import { ImageLightbox } from './ImageLightbox';

interface CurvedRopeCarouselProps {
  label: string;
  title: string;
  intro: string;
  images: ImageAsset[];
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

export function CurvedRopeCarousel({ label, title, intro, images }: CurvedRopeCarouselProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [size, setSize] = useState({ width: 1200, height: 640 });
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const offsetRef = useRef(0);
  const targetRef = useRef<number | null>(null);
  const driftDirectionRef = useRef(1);
  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const dragRef = useRef({ active: false, startX: 0, startOffset: 0, moved: false });
  const suppressClickRef = useRef(false);

  const geometry = useMemo(() => {
    const width = Math.max(size.width, 320);
    const cardWidth = width < 640 ? Math.min(width * 0.66, 260) : width < 1024 ? 280 : 316;
    const cardHeight = Math.round(cardWidth * 1.32);
    const gap = cardWidth + (width < 640 ? 22 : 36);
    const ropeY = width < 640 ? 108 : 144;
    const sag = width < 640 ? 80 : 108;
    const extra = Math.max(0, ((images.length - 1) * gap + cardWidth - width) / 2);
    return { width, cardWidth, cardHeight, gap, ropeY, sag, extra, speed: 0.22 };
  }, [images.length, size.width]);

  const geometryRef = useRef(geometry);
  geometryRef.current = geometry;

  const positionCards = useCallback(() => {
    const geo = geometryRef.current;
    const offset = offsetRef.current;
    const count = images.length;

    cardRefs.current.forEach((element, index) => {
      if (!element) return;
      const x = index * geo.gap - ((count - 1) * geo.gap) / 2 + offset;
      const { y, angleDeg } = getRopePoint(x, geo.width, geo.sag, geo.ropeY);
      element.style.transform = `translate3d(${(x - geo.cardWidth / 2).toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${angleDeg.toFixed(3)}deg)`;
      element.style.zIndex = String(Math.round(10 + y));
    });
  }, [images.length]);

  useEffect(() => {
    const element = stageRef.current;
    if (!element) return;
    const update = () => {
      setSize({ width: element.clientWidth, height: element.clientHeight });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const geo = geometryRef.current;
    offsetRef.current = clamp(offsetRef.current, -geo.extra, geo.extra);
    targetRef.current = null;
    positionCards();
  }, [geometry.extra, positionCards, size.height, size.width]);

  useEffect(() => {
    let frame = 0;
    let lastTime = performance.now();
    let inView = true;

    const tick = (now: number) => {
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const geo = geometryRef.current;

      if (!dragRef.current.active) {
        const target = targetRef.current;
        if (target !== null) {
          const next = offsetRef.current + (target - offsetRef.current) * 0.14;
          offsetRef.current = next;
          if (Math.abs(target - next) < 0.5) {
            offsetRef.current = target;
            targetRef.current = null;
          }
        } else if (
          !reducedMotion &&
          !hoverRef.current &&
          !focusRef.current &&
          geo.extra > 0
        ) {
          offsetRef.current += geo.speed * delta * 60 * driftDirectionRef.current;
          if (offsetRef.current >= geo.extra) {
            offsetRef.current = geo.extra;
            driftDirectionRef.current = -1;
          } else if (offsetRef.current <= -geo.extra) {
            offsetRef.current = -geo.extra;
            driftDirectionRef.current = 1;
          }
        }
        positionCards();
      }

      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      if (frame || !inView) return;
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };

    start();

    const element = stageRef.current;
    const observer = element
      ? new IntersectionObserver(
          ([entry]) => {
            inView = entry.isIntersecting;
            if (inView) start();
            else stop();
          },
          { rootMargin: '160px 0px' }
        )
      : null;
    if (element && observer) observer.observe(element);

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      stop();
      observer?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [positionCards, reducedMotion]);

  const nudge = (direction: 1 | -1) => {
    const geo = geometryRef.current;
    const base = targetRef.current ?? offsetRef.current;
    targetRef.current = clamp(base + direction * geo.gap * 0.8, -geo.extra, geo.extra);
  };

  const path = generateRopeSvgPath(
    geometry.width,
    geometry.sag,
    geometry.ropeY,
    160,
    96
  );

  const pauseForHover = (hovered: boolean) => {
    hoverRef.current = hovered;
  };

  return (
    <section className="rope-section">
      <div className="container">
        <div className="rope-head">
          <div>
            <span className="eyebrow">{label}</span>
            <h2 className="rope-title">{title}</h2>
          </div>
          <div>
            <p className="rope-intro">{intro}</p>
            <div className="strip-controls" style={{ marginTop: '1.25rem' }}>
              <button
                type="button"
                className="strip-button"
                onClick={() => nudge(-1)}
                aria-label="Move to the previous photographs"
              >
                <ArrowLeft aria-hidden="true" size={16} />
              </button>
              <button
                type="button"
                className="strip-button"
                onClick={() => nudge(1)}
                aria-label="Move to the next photographs"
              >
                <ArrowRight aria-hidden="true" size={16} />
              </button>
            </div>
          </div>
        </div>

        <div
          ref={stageRef}
          className="rope-stage"
          role="region"
          aria-roledescription="carousel"
          aria-label={`${title}. Drag the rope or use the arrow keys.`}
          tabIndex={0}
          onPointerEnter={() => pauseForHover(true)}
          onPointerLeave={() => pauseForHover(false)}
          onFocusCapture={() => {
            focusRef.current = true;
          }}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              focusRef.current = false;
            }
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') {
              event.preventDefault();
              nudge(-1);
            }
            if (event.key === 'ArrowRight') {
              event.preventDefault();
              nudge(1);
            }
          }}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            dragRef.current = {
              active: true,
              startX: event.clientX,
              startOffset: offsetRef.current,
              moved: false,
            };
            targetRef.current = null;
            suppressClickRef.current = false;
            event.currentTarget.setPointerCapture?.(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (!dragRef.current.active) return;
            const delta = event.clientX - dragRef.current.startX;
            if (Math.abs(delta) > 6) dragRef.current.moved = true;
            if (!dragRef.current.moved) return;
            const geo = geometryRef.current;
            offsetRef.current = clamp(
              dragRef.current.startOffset + delta,
              -geo.extra,
              geo.extra
            );
            positionCards();
          }}
          onPointerUp={(event) => {
            if (!dragRef.current.active) return;
            dragRef.current.active = false;
            try {
              event.currentTarget.releasePointerCapture?.(event.pointerId);
            } catch {
              /* pointer capture may already be released */
            }
            if (dragRef.current.moved) {
              suppressClickRef.current = true;
              window.setTimeout(() => {
                suppressClickRef.current = false;
              }, 80);
            }
          }}
          onPointerCancel={() => {
            dragRef.current.active = false;
          }}
          onWheel={(event) => {
            if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
            const geo = geometryRef.current;
            targetRef.current = clamp(
              (targetRef.current ?? offsetRef.current) - event.deltaX * 0.7,
              -geo.extra,
              geo.extra
            );
          }}
        >
          <svg
            className="rope-svg"
            width={geometry.width}
            height={size.height}
            viewBox={`0 0 ${geometry.width} ${size.height}`}
            aria-hidden="true"
          >
            <path d={path} fill="none" stroke="currentColor" strokeWidth="1.4" />
          </svg>

          {images.map((image, index) => {
            const initialX =
              index * geometry.gap -
              ((images.length - 1) * geometry.gap) / 2 +
              offsetRef.current;
            const initial = getRopePoint(
              initialX,
              geometry.width,
              geometry.sag,
              geometry.ropeY
            );
            return (
              <div
                className="rope-card"
                key={image.id}
                ref={(element) => {
                  cardRefs.current[index] = element;
                }}
                style={{
                  width: geometry.cardWidth,
                  height: geometry.cardHeight,
                  transform: `translate3d(${(initialX - geometry.cardWidth / 2).toFixed(2)}px, ${initial.y.toFixed(2)}px, 0) rotate(${initial.angleDeg.toFixed(3)}deg)`,
                }}
              >
                <button
                  type="button"
                  className="rope-card-button"
                  onClick={() => {
                    if (!suppressClickRef.current) setActiveIndex(index);
                  }}
                  aria-label={`Open photograph: ${image.caption}`}
                >
                  <img
                    src={image.src}
                    width={image.width}
                    height={image.height}
                    alt={image.alt}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                  />
                  <span className="rope-card-caption">
                    <span>{image.caption}</span>
                    <span>{image.credit.author}</span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        <p className="rope-hint">
          Drag the rope, scroll horizontally, or focus the gallery and use ← →
        </p>
      </div>

      <ImageLightbox
        images={images}
        index={activeIndex}
        onClose={() => setActiveIndex(null)}
        onNavigate={setActiveIndex}
      />
    </section>
  );
}
