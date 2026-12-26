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
import type { StationId, WebGLDiagnosticStatus } from './types';
import { STATIONS, WORLD_CONFIGS, WORLD_ORDER } from './worldConfig';

interface UniverseFallbackProps {
  chapter: ChapterId;
  station: StationId;
  status: WebGLDiagnosticStatus;
  reason: string;
  onSelectStation: (station: StationId) => void;
  onTry3D?: () => void;
}

const STATUS_LABELS: Record<WebGLDiagnosticStatus, string> = {
  loading: '3D loading',
  active: '3D mode active',
  'low-performance': 'Low-performance adaptive mode',
  fallback: 'Accessible 2D mode',
  'webgl-unavailable': 'WebGL unavailable',
  error: '3D scene error',
};

/**
 * Accessible 2D/CSS interactive fallback when WebGL is unavailable, encounters an error,
 * or the visitor explicitly selects Accessible 2D mode.
 * Clearly distinguishes exact diagnostic status and offers a one-click Retry 3D control.
 */
export function UniverseFallback({
  chapter,
  station,
  status,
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
      className="universe-fallback-shell"
      data-chapter={chapter}
      data-status={status}
      aria-labelledby="fallback-hero-title"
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
        <div className="universe-fallback-status" role="status">
          <span className="universe-badge-dot" aria-hidden="true" />
          <strong>{STATUS_LABELS[status]}</strong>
          <span>— {reason}</span>
          {onTry3D && status !== 'webgl-unavailable' && (
            <button type="button" className="universe-inline-btn" onClick={onTry3D}>
              Retry 3D mode
            </button>
          )}
        </div>

        <div className="universe-fallback-header">
          <div>
            <p className="universe-kicker">
              Chapter {ch.index} · {cfg.label} · {cfg.stadiumName}
            </p>
            <h1 id="fallback-hero-title" className="universe-title">
              {ch.hero.headline}
            </h1>
            <p className="universe-dek">{ch.hero.dek}</p>
            <p className="universe-meta">{ch.hero.meta}</p>
          </div>
          {heroImg && (
            <figure className="universe-fallback-portrait">
              <img src={heroImg.src} width={heroImg.width} height={heroImg.height} alt={heroImg.alt} />
              <figcaption>{heroImg.caption}</figcaption>
            </figure>
          )}
        </div>

        <nav className="universe-station-dock universe-station-dock--static" aria-label="Exhibition sections">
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

        <div className="universe-fallback-content">
          {station === 'stadium' && (
            <div className="universe-fallback-grid">
              {ch.stats.items.map((stat) => (
                <article key={stat.label} className="universe-fallback-card">
                  <strong className="universe-stat-num">{stat.value.toLocaleString()}</strong>
                  <span>{stat.label}</span>
                  <p>{stat.note}</p>
                </article>
              ))}
            </div>
          )}

          {station === 'ball' && (
            <article className="universe-fallback-card">
              <strong>32-Panel Match Sphere ({cfg.label} Edition)</strong>
              <p>
                The interactive truncated-icosahedron 3D football requires WebGL. Enable hardware
                acceleration or retry 3D above to spin and kick the sphere.
              </p>
            </article>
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

          {station === 'cinema' && (
            <div className="universe-fallback-video">
              {videos.length > 0 ? (
                <CinematicVideoPlayer video={videos[0]} />
              ) : (
                <p className="universe-fallback-note">
                  No verified match footage is cleared for {cfg.label}. Browse the verified gallery.
                </p>
              )}
            </div>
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

          {station === 'timeline' && (
            <ol className="universe-fallback-timeline">
              {TIMELINE_STOPS.map((stop) => (
                <li key={stop.id}>
                  <strong>{stop.year}</strong> — {stop.title} ({stop.location}): {stop.summary}
                </li>
              ))}
            </ol>
          )}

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
        </div>
      </div>
    </section>
  );
}
