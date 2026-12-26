import { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize, Pause, Play, VolumeX } from 'lucide-react';
import type { VideoAsset } from '../data/media/videos';

interface CinematicVideoPlayerProps {
  video: VideoAsset;
  className?: string;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60);
  const remainder = whole % 60;
  return `${minutes}:${remainder.toString().padStart(2, '0')}`;
}

export function CinematicVideoPlayer({ video, className = '' }: CinematicVideoPlayerProps) {
  const playerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(video.duration);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onTime = () => setCurrentTime(element.currentTime);
    const onMetadata = () => {
      if (Number.isFinite(element.duration)) setDuration(element.duration);
    };
    const onEnded = () => setPlaying(false);
    const onError = () => setFailed(true);

    element.addEventListener('play', onPlay);
    element.addEventListener('pause', onPause);
    element.addEventListener('timeupdate', onTime);
    element.addEventListener('loadedmetadata', onMetadata);
    element.addEventListener('ended', onEnded);
    element.addEventListener('error', onError);

    return () => {
      element.removeEventListener('play', onPlay);
      element.removeEventListener('pause', onPause);
      element.removeEventListener('timeupdate', onTime);
      element.removeEventListener('loadedmetadata', onMetadata);
      element.removeEventListener('ended', onEnded);
      element.removeEventListener('error', onError);
      element.pause();
    };
  }, []);

  const togglePlay = useCallback(async () => {
    const element = videoRef.current;
    if (!element) return;
    if (element.paused) {
      try {
        await element.play();
      } catch {
        setFailed(true);
      }
    } else {
      element.pause();
    }
  }, []);

  const seek = (value: number) => {
    const element = videoRef.current;
    if (!element) return;
    element.currentTime = value;
    setCurrentTime(value);
  };

  const goFullscreen = async () => {
    const player = playerRef.current;
    if (!player) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => undefined);
      return;
    }
    await player.requestFullscreen?.().catch(() => undefined);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={playerRef}
      className={`cinema-player cinema-player--${video.orientation} ${className}`}
      data-playing={playing ? 'true' : 'false'}
      data-webgl-off="true"
    >
      <video
        ref={videoRef}
        poster={video.poster}
        preload="metadata"
        playsInline
        aria-label={`${video.title}. Silent archive footage.`}
        onError={() => setFailed(true)}
      >
        <source src={video.src} type="video/mp4" />
      </video>

      <img className="cinema-poster" src={video.poster} alt="" aria-hidden="true" />

      {failed ? (
        <div className="cinema-error" role="status">
          <p>This clip could not be loaded.</p>
          <p>{video.description}</p>
        </div>
      ) : (
        <>
          <button
            type="button"
            className="cinema-big-play"
            onClick={togglePlay}
            aria-label={playing ? `Pause ${video.title}` : `Play ${video.title}`}
          >
            <span className="cinema-play-icon">
              {playing ? <Pause aria-hidden="true" size={26} /> : <Play aria-hidden="true" size={26} />}
            </span>
          </button>

          <div className="cinema-controls" data-visible={!playing ? 'true' : 'false'}>
            <button
              type="button"
              className="cinema-control"
              onClick={togglePlay}
              aria-label={playing ? 'Pause video' : 'Play video'}
            >
              {playing ? <Pause aria-hidden="true" size={16} /> : <Play aria-hidden="true" size={16} />}
            </button>

            <span className="cinema-time">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>

            <div className="cinema-progress">
              <div className="cinema-progress-track" aria-hidden="true">
                <span className="cinema-progress-fill" style={{ width: `${progress}%` }} />
              </div>
              <input
                className="cinema-range"
                type="range"
                min={0}
                max={duration || 0}
                step={0.1}
                value={Math.min(currentTime, duration || 0)}
                onChange={(event) => seek(Number(event.currentTarget.value))}
                aria-label="Video progress"
              />
            </div>

            <span className="cinema-silent">
              <VolumeX aria-hidden="true" size={13} /> Silent
            </span>

            <button
              type="button"
              className="cinema-control"
              onClick={goFullscreen}
              aria-label="Toggle fullscreen"
            >
              <Maximize aria-hidden="true" size={15} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
