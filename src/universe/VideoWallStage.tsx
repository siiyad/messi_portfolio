import { useEffect, useMemo, useState } from 'react';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { getImages, type ChapterId } from '../data/media/images';
import type { VideoAsset } from '../data/media/videos';
import { SPATIAL_GALLERY_IDS } from './exhibitionData';

interface VideoWallStageProps {
  chapter: ChapterId;
  video: VideoAsset | null;
  videoEl: HTMLVideoElement | null;
  accentColor: string;
}

function PhotoWallFallback({
  chapter,
  accentColor,
}: {
  chapter: ChapterId;
  accentColor: string;
}) {
  const photos = useMemo(
    () => getImages(SPATIAL_GALLERY_IDS[chapter].slice(0, 3)),
    [chapter]
  );
  const textures = useTexture(photos.map((p) => p.src));

  useEffect(() => {
    textures.forEach((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      t.needsUpdate = true;
    });
  }, [textures]);

  return (
    <group position={[0, 4.1, -4.5]}>
      {/* Main architectural jumbotron truss frame */}
      <mesh position={[0, 0, -0.3]}>
        <boxGeometry args={[12.8, 6.4, 0.35]} />
        <meshStandardMaterial color="#11151d" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh position={[0, -3.26, -0.1]}>
        <boxGeometry args={[12.9, 0.1, 0.25]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={1.5}
          toneMapped={false}
        />
      </mesh>
      {photos.map((photo, idx) => {
        const aspect = photo.width / photo.height;
        const h = 4.6;
        const w = Math.min(3.5, Math.max(2.3, h * aspect));
        const x = (idx - 1) * 3.9;
        return (
          <mesh key={photo.id} position={[x, 0, 0]}>
            <planeGeometry args={[w, h]} />
            <meshStandardMaterial
              map={textures[idx]}
              emissiveMap={textures[idx]}
              emissive="#ffffff"
              emissiveIntensity={0.26}
              roughness={0.5}
              metalness={0.04}
            />
          </mesh>
        );
      })}
    </group>
  );
}

/**
 * Giant stadium jumbotron screen displaying verified silent MP4 archive footage.
 * Uses a single shared HTMLVideoElement managed by UniverseStage so HTML controls
 * (play/pause, seek, mute, fullscreen, error fallback) stay 100% synchronized.
 */
export function VideoWallStage({
  chapter,
  video,
  videoEl,
  accentColor,
}: VideoWallStageProps) {
  const posterTex = useTexture(video?.poster ?? getImages(SPATIAL_GALLERY_IDS[chapter].slice(0, 1))[0].src);
  const [hasFrame, setHasFrame] = useState(false);

  const videoTexture = useMemo(() => {
    if (!video || !videoEl) return null;
    const tex = new THREE.VideoTexture(videoEl);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  }, [video, videoEl]);

  useEffect(() => {
    posterTex.colorSpace = THREE.SRGBColorSpace;
    posterTex.needsUpdate = true;
  }, [posterTex]);

  useEffect(() => {
    if (!videoEl) {
      setHasFrame(false);
      return;
    }
    const markReady = () => {
      if (videoEl.readyState >= 2) setHasFrame(true);
    };
    markReady();
    videoEl.addEventListener('loadeddata', markReady);
    videoEl.addEventListener('canplay', markReady);
    videoEl.addEventListener('play', markReady);
    return () => {
      videoEl.removeEventListener('loadeddata', markReady);
      videoEl.removeEventListener('canplay', markReady);
      videoEl.removeEventListener('play', markReady);
    };
  }, [videoEl]);

  useEffect(() => {
    return () => {
      videoTexture?.dispose();
    };
  }, [videoTexture]);

  if (!video) {
    return <PhotoWallFallback chapter={chapter} accentColor={accentColor} />;
  }

  const isPortrait = video.orientation === 'portrait';
  const screenW = isPortrait ? 4.4 : 11.4;
  const screenH = isPortrait ? 7.2 : 6.4;

  return (
    <group position={[0, isPortrait ? 4.4 : 4.2, -4.5]}>
      {/* Support steel legs */}
      {[-screenW / 2 + 0.5, screenW / 2 - 0.5].map((x) => (
        <mesh key={x} position={[x, -(screenH / 2 + 1.5), -0.3]}>
          <boxGeometry args={[0.38, 3.6, 0.38]} />
          <meshStandardMaterial color="#181c24" metalness={0.78} roughness={0.32} />
        </mesh>
      ))}
      {/* Screen casing */}
      <mesh position={[0, 0, -0.22]}>
        <boxGeometry args={[screenW + 0.7, screenH + 0.7, 0.32]} />
        <meshStandardMaterial color="#0e1118" metalness={0.75} roughness={0.28} />
      </mesh>
      {/* Accent LED trim */}
      <mesh position={[0, -(screenH / 2 + 0.36), -0.05]}>
        <boxGeometry args={[screenW + 0.74, 0.08, 0.08]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>
      {/* Active video / poster texture */}
      <mesh position={[0, 0, 0]}>
        <planeGeometry args={[screenW, screenH]} />
        <meshBasicMaterial
          map={hasFrame && videoTexture ? videoTexture : posterTex}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
