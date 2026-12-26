import { Suspense, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import type { ChapterId, ImageAsset } from '../data/media/images';
import type { VideoAsset } from '../data/media/videos';
import type { LiveTelemetry } from './UniverseContext';
import type {
  DeviceProfile,
  JerseyExhibit,
  StationId,
  StoryStageId,
  TimelineStop,
  TrophyCategory,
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
  stage: StoryStageId;
  station: StationId;
  introToken: number;
  focusOverride: CameraFocusOverride | null;
  reducedMotion: boolean;
  kickNonce: number;
  selectedJerseyId: string | null;
  jerseyFlipped: boolean;
  selectedTrophyId: string | null;
  trophyCategory: TrophyCategory | 'all';
  timelineIndex: number;
  selectedGalleryImageId: string | null;
  activeVideo: VideoAsset | null;
  videoEl: HTMLVideoElement | null;
  timelineScrollProgressRef: React.MutableRefObject<number>;
  telemetryRef: React.MutableRefObject<LiveTelemetry>;
  onTexturesReady: () => void;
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
  stage,
  station,
  introToken,
  focusOverride,
  reducedMotion,
  kickNonce,
  selectedJerseyId,
  jerseyFlipped,
  selectedTrophyId,
  trophyCategory,
  timelineIndex,
  selectedGalleryImageId,
  activeVideo,
  videoEl,
  timelineScrollProgressRef,
  telemetryRef,
  onTexturesReady,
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

      {/* Calibrated Stadium + Museum Lighting Rig */}
      <ambientLight intensity={isExhibition ? 0.62 : config.ambientIntensity} />
      <hemisphereLight
        args={[config.hemiSky, config.hemiGround, isExhibition ? 0.94 : config.hemiIntensity]}
      />
      <directionalLight
        position={config.sunPosition}
        color={config.sunColor}
        intensity={isExhibition ? 1.9 : config.keyIntensity}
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
      <directionalLight position={[-22, 16, 26]} color={config.rimColor} intensity={config.rimIntensity} />

      {(isExhibition || station === 'ball') && (
        <pointLight position={[0, 10.5, 6.5]} intensity={32} distance={38} decay={1.55} color="#fff7e8" />
      )}

      {!reducedMotion && (
        <AtmosphereParticles
          count={profile.particleCount}
          color={config.palette.glow}
          reducedMotion={reducedMotion}
        />
      )}

      {/* Always mounted immediately sostadium never flashes blank during texture loads */}
      <StadiumWorld
        config={config}
        profile={profile}
        station={station}
        reducedMotion={reducedMotion}
        onHeroReady={onTexturesReady}
      />

      <FootballArtifact
        config={config}
        station={station}
        reducedMotion={reducedMotion}
        kickNonce={kickNonce}
        onSelect={onBallSelect}
      />

      {station === 'portals' && (
        <Suspense fallback={null}>
          <ChapterPortals
            activeChapter={chapter}
            reducedMotion={reducedMotion}
            onSelectChapter={onPortalSelect}
          />
        </Suspense>
      )}

      {station === 'jerseys' && (
        <Suspense fallback={null}>
          <JerseyExhibition
            selectedId={selectedJerseyId}
            flipped={jerseyFlipped}
            reducedMotion={reducedMotion}
            onSelect={onJerseySelect}
          />
        </Suspense>
      )}

      {station === 'trophies' && (
        <TrophyMuseum
          selectedId={selectedTrophyId}
          categoryFilter={trophyCategory}
          reducedMotion={reducedMotion}
          accentColor={config.palette.accent}
          onSelect={onTrophySelect}
        />
      )}

      {station === 'timeline' && (
        <Suspense fallback={null}>
          <TimelinePathway
            activeIndex={timelineIndex}
            accentColor={config.palette.primary}
            onSelectStop={onTimelineSelect}
          />
        </Suspense>
      )}

      {station === 'gallery' && (
        <Suspense fallback={null}>
          <SpatialGallery
            chapter={chapter}
            accentColor={config.palette.primary}
            selectedImageId={selectedGalleryImageId}
            onSelectImage={onGallerySelect}
          />
        </Suspense>
      )}

      {station === 'cinema' && (
        <Suspense fallback={null}>
          <VideoWallStage
            chapter={chapter}
            video={activeVideo}
            videoEl={videoEl}
            accentColor={config.palette.primary}
          />
        </Suspense>
      )}

      <CameraController
        chapter={chapter}
        config={config}
        stage={stage}
        station={station}
        introToken={introToken}
        focusOverride={focusOverride}
        reducedMotion={reducedMotion}
        orbitDragEnabled={station !== 'ball'}
        timelineScrollProgressRef={timelineScrollProgressRef}
        telemetryRef={telemetryRef}
        onIntroComplete={onIntroComplete}
      />
    </>
  );
}
