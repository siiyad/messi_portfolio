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

export function ParisHero({ chapter }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const image = getImage(chapter.hero.imageId);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const context = gsap.context(() => {
      if (reducedMotion) return;

      gsap.from('.hero-psg-word', {
        yPercent: 26,
        autoAlpha: 0,
        duration: 1.5,
        ease: 'power3.out',
      });
      gsap.from('.hero-psg-figure', {
        yPercent: 10,
        scale: 1.04,
        autoAlpha: 0,
        duration: 1.4,
        ease: 'power3.out',
        delay: 0.2,
      });
      gsap.from('.hero-psg-frame', {
        scaleY: 0,
        transformOrigin: 'bottom',
        duration: 1.2,
        ease: 'power3.inOut',
        delay: 0.3,
      });
      gsap.from('.hero-psg-line > span', {
        yPercent: 115,
        duration: 1.1,
        ease: 'power4.out',
        stagger: 0.09,
        delay: 0.5,
      });
      gsap.from('.hero-psg-reveal', {
        y: 20,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        delay: 0.8,
      });

      gsap.to('.hero-psg-figure img', {
        yPercent: -4,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
      gsap.to('.hero-psg-word', {
        yPercent: 8,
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
    <section className="hero-psg" ref={rootRef} aria-labelledby={`hero-${chapter.id}`}>
      <span className="hero-psg-word" aria-hidden="true">
        PARIS
      </span>
      <div className="hero-psg-glow" aria-hidden="true" />

      <figure className="hero-psg-figure">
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
      </figure>
      <span className="hero-psg-frame" aria-hidden="true" />

      <p className="hero-psg-kicker hero-psg-reveal">
        <span aria-hidden="true">03</span> {chapter.name} · 2021–2023
      </p>

      <div className="hero-psg-copy">
        <h1
          id={`hero-${chapter.id}`}
          className="hero-psg-title"
          aria-label={chapter.hero.headline}
        >
          {chapter.hero.lines.map((line, index) => (
            <span
              className={`hero-psg-line${index === chapter.hero.emphasis ? ' is-emphasis' : ''}`}
              key={line}
              aria-hidden="true"
            >
              <span>{line}</span>
            </span>
          ))}
        </h1>
        <p className="hero-psg-dek hero-psg-reveal">{chapter.hero.dek}</p>
      </div>

      <div className="hero-psg-foot hero-psg-reveal">
        <div className="hero-psg-facts">
          {facts.map((fact) => (
            <span className="hero-psg-fact" key={fact.label}>
              <strong>{fact.value}</strong> {fact.label}
            </span>
          ))}
        </div>
      </div>

      <span className="hero-credit hero-psg-credit">Photograph · {credit}</span>
    </section>
  );
}
