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

export function MiamiHero({ chapter }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const image = getImage(chapter.hero.imageId);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const context = gsap.context(() => {
      if (reducedMotion) return;

      gsap.from('.hero-mia-pink', {
        scaleY: 0,
        transformOrigin: 'bottom',
        duration: 1.2,
        ease: 'power4.inOut',
      });
      gsap.from('.hero-mia-figure', {
        xPercent: 14,
        rotate: 2,
        autoAlpha: 0,
        duration: 1.3,
        ease: 'power3.out',
        delay: 0.15,
      });
      gsap.from('.hero-mia-line > span', {
        yPercent: 115,
        duration: 1.05,
        ease: 'power4.out',
        stagger: 0.08,
        delay: 0.3,
      });
      gsap.from('.hero-mia-reveal', {
        y: 20,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        delay: 0.7,
      });
      gsap.from('.hero-mia-marquee', {
        yPercent: 100,
        duration: 0.9,
        ease: 'power3.out',
        delay: 0.9,
      });

      gsap.to('.hero-mia-figure img', {
        yPercent: -4,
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
  const facts = chapter.stats.items.slice(0, 3);

  return (
    <section className="hero-mia" ref={rootRef} aria-labelledby={`hero-${chapter.id}`}>
      <div className="hero-mia-pink" aria-hidden="true" />

      <div className="hero-mia-copy">
        <p className="hero-mia-kicker hero-mia-reveal">
          <span aria-hidden="true">04</span> {chapter.name} · 2023—
        </p>
        <h1 id={`hero-${chapter.id}`} className="hero-mia-title" aria-label={chapter.hero.headline}>
          {chapter.hero.lines.map((line, index) => (
            <span
              className={`hero-mia-line${index === chapter.hero.emphasis ? ' is-emphasis' : ''}`}
              key={line}
              aria-hidden="true"
            >
              <span>{line}</span>
            </span>
          ))}
        </h1>
        <p className="hero-mia-dek hero-mia-reveal">{chapter.hero.dek}</p>
      </div>

      <figure className="hero-mia-figure">
        <img
          src={image.src}
          width={image.width}
          height={image.height}
          alt={image.alt}
          fetchPriority="high"
          decoding="async"
          draggable={false}
          style={{ objectPosition: chapter.hero.position ?? 'center 16%' }}
        />
      </figure>

      <div className="hero-mia-facts hero-mia-reveal" aria-label="Inter Miami career record">
        {facts.map((fact) => (
          <span className="hero-mia-fact" key={fact.label}>
            <strong>{fact.value}</strong>
            <span>{fact.label}</span>
          </span>
        ))}
      </div>

      <div className="hero-mia-marquee" aria-hidden="true">
        <div className="hero-mia-marquee-track">
          <span>Inter Miami CF — The pink chapter — No. 10 — Fort Lauderdale — 2023—</span>
          <span>Inter Miami CF — The pink chapter — No. 10 — Fort Lauderdale — 2023—</span>
        </div>
      </div>

      <span className="hero-credit hero-mia-credit">Photograph · {credit}</span>
    </section>
  );
}
