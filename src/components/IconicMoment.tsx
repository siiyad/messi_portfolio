import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { Chapter } from '../data/chapters';
import { getImage } from '../data/media/images';
import { usePrefersReducedMotion } from '../lib/usePrefersReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface IconicMomentProps {
  chapter: Chapter;
}

export function IconicMoment({ chapter }: IconicMomentProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const moment = chapter.moment;
  const image = getImage(moment.imageId);
  const secondary = moment.secondaryImageId ? getImage(moment.secondaryImageId) : undefined;

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const context = gsap.context(() => {
      if (reducedMotion) return;

      gsap.from('.moment-media', {
        clipPath: 'inset(0 0 100% 0)',
        duration: 1.25,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: root, start: 'top 76%', once: true },
      });
      gsap.from('.moment-media img', {
        scale: 1.12,
        duration: 1.7,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 76%', once: true },
      });
      gsap.from('.moment-copy > *', {
        y: 24,
        autoAlpha: 0,
        duration: 0.85,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: root, start: 'top 68%', once: true },
      });
      gsap.from('.moment-year', {
        yPercent: 30,
        autoAlpha: 0,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 70%', once: true },
      });
      gsap.from('.moment-secondary', {
        y: 50,
        rotate: 2,
        autoAlpha: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 58%', once: true },
      });
      gsap.to('.moment-media img', {
        yPercent: -5,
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

  if (!image) return null;

  const credit = image.credit.kind === 'commons' ? image.credit.author : 'Project archive';

  return (
    <section
      ref={rootRef}
      className={`moment moment--${moment.layout} moment--${chapter.id}`}
      aria-labelledby={`moment-${chapter.id}`}
    >
      <div className="moment-copy">
        <span className="moment-kicker">
          {moment.kicker}
          <span className="moment-credit">{credit}</span>
        </span>
        <span className="moment-year" aria-hidden="true">
          {moment.year}
        </span>
        <h2 className="moment-title" id={`moment-${chapter.id}`}>
          {moment.title}
        </h2>
        <div className="moment-body">
          {moment.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <p className="moment-caption">{moment.caption}</p>
      </div>

      <figure className="moment-media">
        <img
          src={image.src}
          width={image.width}
          height={image.height}
          alt={image.alt}
          loading="lazy"
          decoding="async"
          style={{ objectPosition: moment.position ?? 'center 24%' }}
        />
      </figure>

      {secondary ? (
        <figure className="moment-secondary">
          <img
            src={secondary.src}
            width={secondary.width}
            height={secondary.height}
            alt={secondary.alt}
            loading="lazy"
            decoding="async"
          />
        </figure>
      ) : null}
    </section>
  );
}
