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

export function BarcelonaHero({ chapter }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const image = getImage(chapter.hero.imageId);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const context = gsap.context(() => {
      if (reducedMotion) return;

      gsap.from('.hero-bar-photo img', {
        scale: 1.16,
        autoAlpha: 0,
        duration: 1.6,
        ease: 'power3.out',
      });
      gsap.from('.hero-bar-slab', {
        xPercent: -100,
        duration: 1.1,
        ease: 'power4.inOut',
      });
      gsap.from('.hero-bar-line > span', {
        yPercent: 115,
        duration: 1.05,
        ease: 'power4.out',
        stagger: 0.08,
        delay: 0.55,
      });
      gsap.from('.hero-bar-reveal', {
        y: 20,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.08,
        delay: 0.85,
      });
      gsap.from('.hero-bar-ten', {
        yPercent: 18,
        autoAlpha: 0,
        duration: 1.2,
        ease: 'power3.out',
        delay: 0.7,
      });
      gsap.from('.hero-bar-divider', {
        scaleY: 0,
        transformOrigin: 'top',
        duration: 1.1,
        ease: 'power3.inOut',
        delay: 0.35,
      });

      gsap.to('.hero-bar-photo img', {
        yPercent: 6,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
      gsap.to('.hero-bar-ten', {
        yPercent: -12,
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
    <section className="hero-bar" ref={rootRef} aria-labelledby={`hero-${chapter.id}`}>
      <figure className="hero-bar-photo">
        <img
          src={image.src}
          width={image.width}
          height={image.height}
          alt={image.alt}
          fetchPriority="high"
          decoding="async"
          draggable={false}
          style={{ objectPosition: chapter.hero.position ?? 'center 30%' }}
        />
      </figure>
      <div className="hero-bar-shade" aria-hidden="true" />

      <div className="hero-bar-slab">
        <p className="hero-bar-kicker hero-bar-reveal">
          <span aria-hidden="true">02</span> {chapter.name} · 2004–2021
        </p>
        <h1
          id={`hero-${chapter.id}`}
          className="hero-bar-title"
          aria-label={chapter.hero.headline}
        >
          {chapter.hero.lines.map((line, index) => (
            <span
              className={`hero-bar-line${index === chapter.hero.emphasis ? ' is-emphasis' : ''}`}
              key={line}
              aria-hidden="true"
            >
              <span>{line}</span>
            </span>
          ))}
        </h1>
        <p className="hero-bar-dek hero-bar-reveal">{chapter.hero.dek}</p>
        <p className="hero-bar-meta hero-bar-reveal">{chapter.hero.meta}</p>
      </div>

      <span className="hero-bar-divider" aria-hidden="true" />
      <span className="hero-bar-ten" aria-hidden="true">
        10
      </span>
      <span className="hero-bar-word" aria-hidden="true">
        Més que un club
      </span>
      <span className="hero-credit hero-bar-credit">Photograph · {credit}</span>
    </section>
  );
}
