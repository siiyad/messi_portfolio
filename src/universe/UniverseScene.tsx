import { Suspense, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ChapterId, ImageAsset } from '../data/media/images';
import type { VideoAsset } from '../data/media/videos';
import type {
  DeviceProfile,
  JerseyExhibit,
  StationId,
  TimelineStop,
  TrophyExhibit,
  WorldConfig,
} from './types';
import { createSkyDomeMaterial } from './shaders';
import { CameraController, type CameraFocusOverride } from './CameraController';
import { StadiumWorld } from './StadiumWorld';
import { FootballArtifact } from './FootballArtifact';
import { ChapterPortals } from './ChapterPortals';
import { JerseyExhibition } from './JerseyExhibition';
import { TrophyMuseum } from './TrophyMuseum';
import { TimelinePathway } from './TimelinePathway';
import { SpatialGallery } from './SpatialGallery';
import { VideoWallStage } from './VideoWallStage';
import { AtmosphereParticles } from './AtmosphereParticles';

interface UniverseSceneProps {
  chapter: ChapterId;
  config: WorldConfig;
  profile: DeviceProfile;
  station: StationId;
  introToken: number;
  focusOverride: CameraFocusOverride | null;
  reducedMotion: boolean;
  kickNonce: number;
  selectedJerseyId: string | null;
  jerseyFlipped: boolean;
  selectedTrophyId: string | null;
  timelineIndex: number;
  selectedGalleryImageId: string | null;
  activeVideo: VideoAsset | null;
  videoEl: HTMLVideoElement | null;
  onIntroComplete: () => void;
  onBallSelect: () => void;
  onPortalSelect: (chapter: ChapterId, pos: [number, number, number]) => void;
  onJerseySelect: (exhibit: JerseyExhibit, pos: [number, number, number]) => void;
  onTrophySelect: (trophy: TrophyExhibit, pos: [number, number, number]) => void;
  onTimelineSelect: (index: number, stop: TimelineStop, pos: [number, number, number]) => void;
  onGallerySelect: (image: ImageAsset, index: number, pos: [number, number, number]) => void;
}

function SkyDome({ config, reducedMotion }: { config: WorldConfig; reducedMotion: boolean }) {
  const mat = useMemo(
    () =>
      createSkyDomeMaterial(
        config.palette.skyTop,
        config.palette.skyMid,
        config.palette.skyHorizon,
        config.sunPosition,
        config.sunColor
      ),
    [
      config.palette.skyTop,
      config.palette.skyMid,
      config.palette.skyHorizon,
      config.sunPosition,
      config.sunColor,
    ]
  );

  useEffect(() => () => mat.dispose(), [mat]);

  useFrame((state) => {
    if (!reducedMotion) {
      mat.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <mesh material={mat} frustumCulled={false}>
      <sphereGeometry args={[190, 24, 16]} />
    </mesh>
  );
}

export function UniverseScene({
  chapter,
  config,
  profile,
  station,
  introToken,
  focusOverride,
  reducedMotion,
  kickNonce,
  selectedJerseyId,
  jerseyFlipped,
  selectedTrophyId,
  timelineIndex,
  selectedGalleryImageId,
  activeVideo,
  videoEl,
  onIntroComplete,
  onBallSelect,
  onPortalSelect,
  onJerseySelect,
  onTrophySelect,
  onTimelineSelect,
  onGallerySelect,
}: UniverseSceneProps) {
  const isExhibition =
    station === 'portals' ||
    station === 'jerseys' ||
    station === 'trophies' ||
    station === 'timeline' ||
    station === 'gallery';

  return (
    <>
      <color attach="background" args={[config.palette.fog]} />
      <fog attach="fog" args={[config.palette.fog, config.fogNear, config.fogFar]} />

      <SkyDome config={config} reducedMotion={reducedMotion} />

      {/* Controlled Stadium + Museum Lighting Rig */}
      <ambientLight intensity={isExhibition ? 0.58 : config.ambientIntensity} />
      <hemisphereLight
        args={[config.hemiSky, config.hemiGround, isExhibition ? 0.9 : config.hemiIntensity]}
      />
      <directionalLight
        position={config.sunPosition}
        color={config.sunColor}
        intensity={isExhibition ? 1.85 : config.keyIntensity}
        castShadow={profile.shadows}
        shadow-mapSize={[profile.shadowMapSize || 512, profile.shadowMapSize || 512]}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={38}
        shadow-camera-bottom={-38}
        shadow-camera-near={5}
        shadow-camera-far={130}
        shadow-bias={-0.0005}
      />
      <directionalLight
        position={[-22, 16, 26]}
        color={config.rimColor}
        intensity={config.rimIntensity}
      />

      {/* Focused museum key light when inside close exhibition rooms */}
      {(isExhibition || station === 'ball') && (
        <pointLight
          position={[0, 9.5, 6]}
          intensity={26}
          distance={34}
          decay={1.6}
          color="#fff7e8"
        />
      )}

      {/* Subtle stadium atmosphere motes */}
      {!reducedMotion && (
        <AtmosphereParticles
          count={profile.particleCount}
          color={config.palette.glow}
          reducedMotion={reducedMotion}
        />
      )}

      <Suspense fallback={null}>
        <StadiumWorld
          config={config}
          profile={profile}
          station={station}
          reducedMotion={reducedMotion}
        />

        <FootballArtifact
          config={config}
          station={station}
          reducedMotion={reducedMotion}
          kickNonce={kickNonce}
          onSelect={onBallSelect}
        />

        {station === 'portals' && (
          <ChapterPortals
            activeChapter={chapter}
            reducedMotion={reducedMotion}
            onSelectChapter={onPortalSelect}
          />
        )}

        {station === 'jerseys' && (
          <JerseyExhibition
            selectedId={selectedJerseyId}
            flipped={jerseyFlipped}
            reducedMotion={reducedMotion}
            onSelect={onJerseySelect}
          />
        )}

        {station === 'trophies' && (
          <TrophyMuseum
            selectedId={selectedTrophyId}
            reducedMotion={reducedMotion}
            accentColor={config.palette.accent}
            onSelect={onTrophySelect}
          />
        )}

        {station === 'timeline' && (
          <TimelinePathway
            activeIndex={timelineIndex}
            accentColor={config.palette.primary}
            onSelectStop={onTimelineSelect}
          />
        )}

        {station === 'gallery' && (
          <SpatialGallery
            chapter={chapter}
            accentColor={config.palette.primary}
            selectedImageId={selectedGalleryImageId}
            onSelectImage={onGallerySelect}
          />
        )}

        {station === 'cinema' && (
          <VideoWallStage
            chapter={chapter}
            video={activeVideo}
            videoEl={videoEl}
            accentColor={config.palette.primary}
          />
        )}
      </Suspense>

      <CameraController
        chapter={chapter}
        config={config}
        station={station}
        introToken={introToken}
        focusOverride={focusOverride}
        reducedMotion={reducedMotion}
        onIntroComplete={onIntroComplete}
        orbitDragEnabled={station !== 'ball'}
      />
    </>
  );
}
