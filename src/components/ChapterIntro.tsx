import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Chapter } from '../data/chapters';
import type { ImageAsset } from '../data/media/images';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface ChapterIntroProps {
  chapter: Chapter;
  image: ImageAsset;
}

const TITLE_ID = 'chapter-intro-title';

export function ChapterIntro({ chapter, image }: ChapterIntroProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const context = gsap.context(() => {
      if (reducedMotion) return;

      gsap.from('.chapter-intro-media', {
        clipPath: 'inset(0 0 100% 0)',
        duration: 1.2,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: root, start: 'top 78%', once: true },
      });
      gsap.from('.chapter-intro-media img', {
        scale: 1.12,
        duration: 1.6,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 78%', once: true },
      });
      gsap.from('.chapter-intro-rule', {
        scaleX: 0,
        transformOrigin: 'left',
        duration: 0.9,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: root, start: 'top 70%', once: true },
      });
      gsap.from('.chapter-intro-kicker, .chapter-intro-title, .chapter-intro-dek', {
        y: 26,
        autoAlpha: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.12,
        scrollTrigger: { trigger: root, start: 'top 70%', once: true },
      });
      gsap.from('.chapter-intro-body p, .chapter-intro-quote', {
        y: 18,
        autoAlpha: 0,
        duration: 0.8,
        ease: 'power2.out',
        stagger: 0.1,
        scrollTrigger: { trigger: root, start: 'top 56%', once: true },
      });

      gsap.to('.chapter-intro-media img', {
        yPercent: -4,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, root);

    return () => context.revert();
  }, [reducedMotion]);

  const credit = image.credit.kind === 'commons' ? image.credit.author : 'Project archive';

  return (
    <section
      ref={rootRef}
      className={`chapter-intro chapter-intro--${chapter.id}`}
      aria-labelledby={TITLE_ID}
    >
      <span className="chapter-intro-index" aria-hidden="true">
        {chapter.index}
      </span>

      <div className="container chapter-intro-layout">
        <figure className="chapter-intro-media">
          <img
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            loading="lazy"
            decoding="async"
          />
        </figure>

        <div className="chapter-intro-copy">
          <p className="chapter-intro-kicker">{chapter.intro.label}</p>
          <span className="chapter-intro-rule" aria-hidden="true" />
          <h2 className="chapter-intro-title" id={TITLE_ID}>
            {chapter.intro.title}
          </h2>
          <p className="chapter-intro-dek">{chapter.intro.caption}</p>
          <div className="chapter-intro-body">
            {chapter.intro.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {chapter.intro.quote ? (
            <blockquote className="chapter-intro-quote">
              “{chapter.intro.quote.text}”
              <cite>{chapter.intro.quote.attribution}</cite>
            </blockquote>
          ) : null}
          <p className="chapter-intro-credit">Photograph · {credit}</p>
        </div>
      </div>
    </section>
  );
}
