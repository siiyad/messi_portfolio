import { Link } from 'react-router-dom';
import { getChapter } from '../data/chapters';
import { getImage, getImages, type ChapterId } from '../data/media/images';
import { getVideosByChapter } from '../data/media/videos';
import { CinematicVideoPlayer } from '../components/CinematicVideoPlayer';
import {
  JERSEY_EXHIBITS,
  SPATIAL_GALLERY_IDS,
  TIMELINE_STOPS,
  TROPHY_EXHIBITS,
} from './exhibitionData';
import type { StationId } from './types';
import { STATIONS, WORLD_CONFIGS, WORLD_ORDER } from './worldConfig';

interface UniverseFallbackProps {
  chapter: ChapterId;
  station: StationId;
  reason: string;
  onSelectStation: (station: StationId) => void;
  onTry3D?: () => void;
}

/**
 * Accessible 2D/CSS interactive fallback when WebGL is unavailable, context is lost,
 * or the visitor chooses Lite/2D mode. Never leaves a blank viewport.
 */
export function UniverseFallback({
  chapter,
  station,
  reason,
  onSelectStation,
  onTry3D,
}: UniverseFallbackProps) {
  const cfg = WORLD_CONFIGS[chapter];
  const ch = getChapter(chapter);
  const heroImg = getImage(cfg.heroImageId);
  const gallery = getImages(SPATIAL_GALLERY_IDS[chapter]);
  const videos = getVideosByChapter(chapter);

  return (
    <section
      className="universe-stage universe-stage--fallback"
      data-chapter={chapter}
      aria-labelledby="universe-hero-title"
      style={
        {
          '--u-primary': cfg.palette.primary,
          '--u-accent': cfg.palette.accent,
          '--u-surface': cfg.palette.uiSurface,
        } as React.CSSProperties
      }
    >
      <div className="universe-fallback-backdrop" aria-hidden="true">
        {heroImg && (
          <img
            src={heroImg.src}
            alt=""
            className="universe-fallback-img"
            style={{ objectPosition: ch.hero.position ?? 'center 14%' }}
          />
        )}
        <div className="universe-fallback-scrim" />
      </div>

      <div className="universe-fallback-inner container">
        <div className="universe-fallback-header">
          <div>
            <p className="universe-kicker">
              {ch.index} · {cfg.label} · {cfg.stadiumName}
            </p>
            <h1 id="universe-hero-title" className="universe-title">
              {ch.hero.headline}
            </h1>
            <p className="universe-dek">{ch.hero.dek}</p>
            <p className="universe-fallback-note">
              Accessible 2D exhibition mode ({reason}).
              {onTry3D ? (
                <>
                  {' '}
                  <button type="button" className="universe-inline-btn" onClick={onTry3D}>
                    Return to 3D mode
                  </button>
                </>
              ) : null}
            </p>
          </div>
          {heroImg && station === 'stadium' && (
            <figure className="universe-fallback-portrait">
              <img src={heroImg.src} width={heroImg.width} height={heroImg.height} alt={heroImg.alt} />
              <figcaption>{heroImg.caption}</figcaption>
            </figure>
          )}
        </div>

        {station === 'portals' && (
          <div className="universe-fallback-grid">
            {WORLD_ORDER.map((id) => {
              const wc = WORLD_CONFIGS[id];
              const pImg = getImage(wc.heroImageId);
              return (
                <Link key={id} to={wc.route} className="universe-fallback-card">
                  {pImg && <img src={pImg.src} alt={pImg.alt} />}
                  <strong>{wc.label}</strong>
                  <span>{wc.stadiumName} · {wc.era}</span>
                </Link>
              );
            })}
          </div>
        )}

        {station === 'jerseys' && (
          <div className="universe-fallback-grid">
            {JERSEY_EXHIBITS.map((ex) => {
              const img = getImage(ex.primaryImageId);
              return (
                <article key={ex.id} className="universe-fallback-card">
                  {img && <img src={img.src} alt={img.alt} />}
                  <strong>{ex.club} #{ex.number}</strong>
                  <span>{ex.seasonNote}</span>
                </article>
              );
            })}
          </div>
        )}

        {station === 'trophies' && (
          <div className="universe-fallback-grid">
            {TROPHY_EXHIBITS.map((t) => (
              <article key={t.id} className="universe-fallback-card">
                <span className="universe-pill">{t.category} · {t.countLabel}</span>
                <strong>{t.name}</strong>
                <span>{t.years}</span>
                <p>{t.summary}</p>
              </article>
            ))}
          </div>
        )}

        {station === 'timeline' && (
          <ol className="universe-fallback-timeline">
            {TIMELINE_STOPS.map((stop) => (
              <li key={stop.id}>
                <strong>{stop.year}</strong> — {stop.title} ({stop.location}): {stop.summary}
              </li>
            ))}
          </ol>
        )}

        {station === 'gallery' && (
          <div className="universe-fallback-grid">
            {gallery.map((img) => (
              <figure key={img.id} className="universe-fallback-card">
                <img src={img.src} alt={img.alt} />
                <figcaption>{img.caption}</figcaption>
              </figure>
            ))}
          </div>
        )}

        {station === 'cinema' && (
          <div className="universe-fallback-video">
            {videos.length > 0 ? (
              <CinematicVideoPlayer video={videos[0]} />
            ) : (
              <p className="universe-fallback-note">
                No verified match footage is available for {cfg.label}. Explore the verified photo gallery above.
              </p>
            )}
          </div>
        )}

        {station === 'ball' && (
          <div className="universe-fallback-card">
            <strong>32-Panel Match Football ({cfg.label} Edition)</strong>
            <p>
              Interactive truncated-icosahedron 3D model is active when WebGL is enabled. In 2D mode,
              explore the club record below: {ch.hero.meta}.
            </p>
          </div>
        )}

        <nav className="universe-station-dock universe-station-dock--static" aria-label="Exhibition stations">
          {STATIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`universe-station-btn${station === s.id ? ' is-active' : ''}`}
              aria-pressed={station === s.id}
              onClick={() => onSelectStation(s.id)}
            >
              <span>{s.shortLabel}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
