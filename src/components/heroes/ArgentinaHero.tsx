import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Chapter } from '../../data/chapters';
import { getImage } from '../../data/media/images';
import { usePrefersReducedMotion } from '../../lib/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  chapter: Chapter;
}

export function ArgentinaHero({ chapter }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const image = getImage(chapter.hero.imageId);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const context = gsap.context(() => {
      if (reducedMotion) return;

      gsap.from('.hero-arg-sun', {
        scale: 0.72,
        autoAlpha: 0,
        duration: 1.8,
        ease: 'power3.out',
      });
      gsap.from('.hero-arg-figure', {
        yPercent: 9,
        autoAlpha: 0,
        duration: 1.4,
        ease: 'power3.out',
        delay: 0.15,
      });
      gsap.from('.hero-arg-line > span', {
        yPercent: 115,
        duration: 1.15,
        ease: 'power4.out',
        stagger: 0.09,
        delay: 0.25,
      });
      gsap.from('.hero-arg-reveal', {
        y: 22,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        delay: 0.85,
      });
      gsap.from('.hero-arg-ticker', {
        yPercent: 100,
        duration: 0.9,
        ease: 'power3.out',
        delay: 1,
      });

      gsap.to('.hero-arg-figure img', {
        yPercent: -5,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
      gsap.to('.hero-arg-sun', {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, root);

    return () => context.revert();
  }, [reducedMotion]);

  if (!image) return null;

  const credit = image.credit.kind === 'commons' ? image.credit.author : 'Project archive';

  return (
    <section
      ref={rootRef}
      className="hero-arg"
      aria-labelledby={`hero-${chapter.id}`}
    >
      <div className="hero-arg-stripes" aria-hidden="true" />
      <div className="hero-arg-sun" aria-hidden="true" />

      <figure className="hero-arg-figure">
        <img
          src={image.src}
          width={image.width}
          height={image.height}
          alt={image.alt}
          fetchPriority="high"
          decoding="async"
          draggable={false}
          style={{ objectPosition: chapter.hero.position ?? 'center 20%' }}
        />
        <span className="hero-arg-wash" aria-hidden="true" />
      </figure>

      <div className="hero-arg-copy">
        <p className="hero-arg-kicker hero-arg-reveal">
          <span aria-hidden="true">01</span>
          {chapter.name} · The national team
        </p>
        <h1
          id={`hero-${chapter.id}`}
          className="hero-arg-title"
          aria-label={chapter.hero.headline}
        >
          {chapter.hero.lines.map((line, index) => (
            <span
              className={`hero-arg-line${index === chapter.hero.emphasis ? ' is-emphasis' : ''}`}
              key={line}
              aria-hidden="true"
            >
              <span>{line}</span>
            </span>
          ))}
        </h1>
        <p className="hero-arg-dek hero-arg-reveal">{chapter.hero.dek}</p>
      </div>

      <div className="hero-arg-ticker" aria-label="Argentina career record">
        {chapter.stats.items.map((item) => (
          <div className="hero-arg-stat" key={item.label}>
            <span className="hero-arg-stat-value">
              {new Intl.NumberFormat('en-US').format(item.value)}
              {item.suffix ? <sup>{item.suffix}</sup> : null}
            </span>
            <span className="hero-arg-stat-label">{item.label}</span>
          </div>
        ))}
      </div>

      <span className="hero-credit hero-arg-credit">Photograph · {credit}</span>
    </section>
  );
}
