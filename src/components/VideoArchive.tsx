import { useEffect, useRef, useState } from 'react';
import { Play, X } from 'lucide-react';
import type { VideoAsset } from '../data/media/videos';
import { CinematicVideoPlayer } from './CinematicVideoPlayer';
import { useLockBodyScroll } from '../lib/useLockBodyScroll';

function formatDuration(seconds: number): string {
  const whole = Math.round(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

interface VideoArchiveProps {
  label: string;
  title: string;
  intro: string;
  videos: VideoAsset[];
}

export function VideoArchive({ label, title, intro, videos }: VideoArchiveProps) {
  const [activeVideo, setActiveVideo] = useState<VideoAsset | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  useLockBodyScroll(Boolean(activeVideo));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (activeVideo && !dialog.open) dialog.showModal();
    if (!activeVideo && dialog.open) dialog.close();
  }, [activeVideo]);

  return (
    <section className="section" aria-labelledby="video-archive-title">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">{label}</span>
          <div>
            <h2 className="section-title" id="video-archive-title">
              {title}
            </h2>
            <p className="section-note">{intro}</p>
          </div>
        </div>

        <div className="section-body archive-grid">
          {videos.map((video) => (
            <button
              type="button"
              className="archive-card"
              key={video.id}
              onClick={() => setActiveVideo(video)}
              aria-label={`Play ${video.title}, ${formatDuration(video.duration)}`}
            >
              <span className="archive-card-media">
                <img
                  src={video.poster}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  width={video.orientation === 'portrait' ? 540 : 960}
                  height={video.orientation === 'portrait' ? 960 : 540}
                />
                <span className="archive-card-play" aria-hidden="true">
                  <span>
                    <Play size={18} />
                  </span>
                </span>
              </span>
              <span className="archive-card-body">
                <span>
                  <span className="archive-card-title">{video.title}</span>
                  <span className="archive-card-desc">{video.description}</span>
                </span>
                <span className="archive-card-duration">{formatDuration(video.duration)}</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="video-modal"
        aria-labelledby="video-modal-title"
        onClose={() => setActiveVideo(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setActiveVideo(null);
        }}
      >
        {activeVideo ? (
          <>
            <div className="video-modal-head">
              <div>
                <h3 id="video-modal-title">{activeVideo.title}</h3>
                <p>
                  {formatDuration(activeVideo.duration)} · {activeVideo.credit.license} · Silent
                </p>
              </div>
              <button
                type="button"
                className="lightbox-close"
                onClick={() => setActiveVideo(null)}
              >
                <X aria-hidden="true" size={14} /> Close
              </button>
            </div>
            <div className="video-modal-stage">
              <CinematicVideoPlayer video={activeVideo} />
            </div>
            <p className="video-modal-note">{activeVideo.description}</p>
          </>
        ) : null}
      </dialog>
    </section>
  );
}
