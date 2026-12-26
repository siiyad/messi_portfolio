import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import type { ChapterId } from '../data/media/images';
import { TIMELINE_STOPS } from './exhibitionData';
import type { LiveTelemetry } from './UniverseContext';
import type { StationId, StoryStageId, WorldConfig } from './types';
import { getChapterIntroSequence } from './worldConfig';

export interface CameraFocusOverride {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
}

interface CameraControllerProps {
  chapter: ChapterId;
  config: WorldConfig;
  stage: StoryStageId;
  station: StationId;
  introToken: number;
  focusOverride: CameraFocusOverride | null;
  reducedMotion: boolean;
  orbitDragEnabled: boolean;
  timelineScrollProgressRef: React.MutableRefObject<number>;
  telemetryRef: React.MutableRefObject<LiveTelemetry>;
  onIntroComplete?: () => void;
}

function getTimelinePose(progress: number): {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
} {
  const maxIdx = Math.max(1, TIMELINE_STOPS.length - 1);
  const floatIdx = Math.max(0, Math.min(maxIdx, progress * maxIdx));
  const spacing = 8.4;
  const x = Math.sin(floatIdx * Math.PI) * 0.45 + (Math.round(floatIdx) % 2 === 0 ? -0.5 : 0.5);
  const zTarget = 4 - floatIdx * spacing;
  const xTarget = (Math.cos(floatIdx * Math.PI) * -1) * 1.45;
  return {
    position: [x, 2.55, zTarget + 7.4],
    target: [xTarget, 2.05, zTarget],
    fov: 46,
  };
}

/**
 * SINGLE authoritative camera controller for the entire Messi Legacy V3 universe.
 *
 * - Plays each club's bespoke cinematic opening trajectory on route entry / Replay Intro.
 * - Seamlessly glides between all 11 ScrollTrigger-driven storytelling stages (`entrance` -> `portals`).
 * - Continuously scrubs the 3D camera down the 10-arch Career Timeline pathway as you scroll.
 * - Allows clicking any 3D exhibit to focus closely without fighting scroll, plus gentle pointer/drag orbit.
 * - Writes camera telemetry into a ref (zero React re-renders inside useFrame).
 */
export function CameraController({
  chapter,
  config,
  stage,
  station,
  introToken,
  focusOverride,
  reducedMotion,
  orbitDragEnabled,
  timelineScrollProgressRef,
  telemetryRef,
  onIntroComplete,
}: CameraControllerProps) {
  const { camera, size, gl, invalidate } = useThree();
  const rigRef = useRef({
    px: config.camera.stadium.position[0],
    py: config.camera.stadium.position[1],
    pz: config.camera.stadium.position[2],
    tx: config.camera.stadium.target[0],
    ty: config.camera.stadium.target[1],
    tz: config.camera.stadium.target[2],
    fov: config.camera.stadium.fov,
  });

  const userOffset = useRef({
    yaw: 0,
    pitch: 0,
    targetYaw: 0,
    targetPitch: 0,
    pointerX: 0,
    pointerY: 0,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const lastIntroToken = useRef<number>(-1);
  const lastChapterRef = useRef<ChapterId>(chapter);
  const fpsAccum = useRef({ frames: 0, elapsed: 0 });
  const introActiveRef = useRef(false);

  // Pointer parallax & drag-to-orbit on open canvas areas
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerMove = (event: PointerEvent) => {
      const rect = dom.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        userOffset.current.pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        userOffset.current.pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      }

      if (orbitDragEnabled && userOffset.current.dragging) {
        const dx = event.clientX - userOffset.current.lastX;
        const dy = event.clientY - userOffset.current.lastY;
        userOffset.current.lastX = event.clientX;
        userOffset.current.lastY = event.clientY;
        userOffset.current.targetYaw = Math.max(
          -0.78,
          Math.min(0.78, userOffset.current.targetYaw - dx * 0.0044)
        );
        userOffset.current.targetPitch = Math.max(
          -0.28,
          Math.min(0.32, userOffset.current.targetPitch + dy * 0.003)
        );
        invalidate();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!orbitDragEnabled) return;
      userOffset.current.dragging = true;
      userOffset.current.lastX = event.clientX;
      userOffset.current.lastY = event.clientY;
    };

    const onPointerUp = () => {
      userOffset.current.dragging = false;
    };

    const onPointerLeave = () => {
      userOffset.current.dragging = false;
      userOffset.current.pointerX = 0;
      userOffset.current.pointerY = 0;
    };

    dom.addEventListener('pointermove', onPointerMove, { passive: true });
    dom.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    dom.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [gl.domElement, orbitDragEnabled, invalidate]);

  // Adjust framing smoothly on portrait / tablet / mobile viewports
  const computePreset = (
    rawPos: [number, number, number],
    rawTarget: [number, number, number],
    rawFov: number,
    mobileZoomFactor = 1.34,
    mobileYOffset = 0.65
  ) => {
    const aspect = size.width / Math.max(1, size.height);
    if (aspect >= 1.15) {
      return { pos: rawPos, target: rawTarget, fov: rawFov };
    }
    const portraitBlend = Math.min(1, (1.15 - aspect) / 0.6);
    const scale = 1 + (mobileZoomFactor - 1) * portraitBlend;
    const dx = rawPos[0] - rawTarget[0];
    const dy = rawPos[1] - rawTarget[1];
    const dz = rawPos[2] - rawTarget[2];
    return {
      pos: [
        rawTarget[0] + dx * scale,
        rawTarget[1] + dy * (1 + portraitBlend * 0.16) + mobileYOffset * portraitBlend,
        rawTarget[2] + dz * scale,
      ] as [number, number, number],
      target: rawTarget,
      fov: rawFov + portraitBlend * 7,
    };
  };

  // Drive GSAP camera transitions for intros, stages, and focus overrides
  useEffect(() => {
    timelineRef.current?.kill();
    const rig = rigRef.current;

    const shouldRunIntro =
      stage === 'entrance' &&
      !focusOverride &&
      introToken !== lastIntroToken.current &&
      !reducedMotion;

    if (shouldRunIntro) {
      lastIntroToken.current = introToken;
      lastChapterRef.current = chapter;
      userOffset.current.targetYaw = 0;
      userOffset.current.targetPitch = 0;
      introActiveRef.current = true;

      const sequence = getChapterIntroSequence(chapter);
      const start = computePreset(
        sequence[0].position,
        sequence[0].target,
        config.camera.stadium.fov + (sequence[0].fovOffset ?? 4),
        config.camera.stadium.mobileZoomFactor,
        config.camera.stadium.mobileYOffset
      );

      rig.px = start.pos[0];
      rig.py = start.pos[1];
      rig.pz = start.pos[2];
      rig.tx = start.target[0];
      rig.ty = start.target[1];
      rig.tz = start.target[2];
      rig.fov = start.fov;

      const tl = gsap.timeline({
        onComplete: () => {
          introActiveRef.current = false;
          onIntroComplete?.();
        },
      });

      for (let i = 1; i < sequence.length; i += 1) {
        const beat = sequence[i];
        const adjusted = computePreset(
          beat.position,
          beat.target,
          config.camera.stadium.fov + (beat.fovOffset ?? 0),
          config.camera.stadium.mobileZoomFactor,
          config.camera.stadium.mobileYOffset
        );
        tl.to(rig, {
          px: adjusted.pos[0],
          py: adjusted.pos[1],
          pz: adjusted.pos[2],
          tx: adjusted.target[0],
          ty: adjusted.target[1],
          tz: adjusted.target[2],
          fov: adjusted.fov,
          duration: beat.duration,
          ease: i === sequence.length - 1 ? 'power3.out' : 'power2.inOut',
        });
      }

      timelineRef.current = tl;
      return () => {
        tl.kill();
        introActiveRef.current = false;
      };
    }

    // Cancel intro flag when user jumps straight into storytelling
    introActiveRef.current = false;

    const storyPreset =
      stage === 'entrance' || stage === 'reveal' || stage === 'moment' || stage === 'career'
        ? config.storyCameras[stage]
        : config.camera[station];

    const rawDesired = focusOverride
      ? {
          position: focusOverride.position,
          target: focusOverride.target,
          fov: focusOverride.fov ?? storyPreset.fov,
          mobileZoomFactor: 1.24,
          mobileYOffset: 0.25,
        }
      : stage === 'timeline'
        ? {
            ...getTimelinePose(timelineScrollProgressRef.current),
            mobileZoomFactor: 1.26,
            mobileYOffset: 0.35,
          }
        : storyPreset;

    const desired = computePreset(
      rawDesired.position,
      rawDesired.target,
      rawDesired.fov,
      rawDesired.mobileZoomFactor,
      rawDesired.mobileYOffset
    );

    userOffset.current.targetYaw = 0;
    userOffset.current.targetPitch = 0;

    if (reducedMotion) {
      rig.px = desired.pos[0];
      rig.py = desired.pos[1];
      rig.pz = desired.pos[2];
      rig.tx = desired.target[0];
      rig.ty = desired.target[1];
      rig.tz = desired.target[2];
      rig.fov = desired.fov;
      if (introToken !== lastIntroToken.current) {
        lastIntroToken.current = introToken;
        onIntroComplete?.();
      }
      invalidate();
      return;
    }

    const duration = lastChapterRef.current !== chapter ? 1.25 : focusOverride ? 0.85 : 1.05;
    lastChapterRef.current = chapter;

    const tl = gsap.timeline();
    tl.to(rig, {
      px: desired.pos[0],
      py: desired.pos[1],
      pz: desired.pos[2],
      tx: desired.target[0],
      ty: desired.target[1],
      tz: desired.target[2],
      fov: desired.fov,
      duration,
      ease: 'power3.inOut',
    });
    timelineRef.current = tl;

    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter, stage, station, introToken, focusOverride, reducedMotion, size.width, size.height]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    const rig = rigRef.current;
    const u = userOffset.current;

    // Continuous scroll-scrubbed camera travel inside the 3D Timeline pathway
    if (stage === 'timeline' && !focusOverride && !introActiveRef.current) {
      const targetPose = computePreset(
        getTimelinePose(timelineScrollProgressRef.current).position,
        getTimelinePose(timelineScrollProgressRef.current).target,
        46,
        1.26,
        0.35
      );
      const blend = reducedMotion ? 1 : 1 - Math.exp(-5.0 * dt);
      rig.px += (targetPose.pos[0] - rig.px) * blend;
      rig.py += (targetPose.pos[1] - rig.py) * blend;
      rig.pz += (targetPose.pos[2] - rig.pz) * blend;
      rig.tx += (targetPose.target[0] - rig.tx) * blend;
      rig.ty += (targetPose.target[1] - rig.ty) * blend;
      rig.tz += (targetPose.target[2] - rig.tz) * blend;
      rig.fov += (targetPose.fov - rig.fov) * blend;
    }

    const damping = 1 - Math.exp(-5.5 * dt);
    const targetYaw = reducedMotion ? 0 : u.targetYaw + (orbitDragEnabled ? -u.pointerX * 0.055 : 0);
    const targetPitch = reducedMotion ? 0 : u.targetPitch + (orbitDragEnabled ? u.pointerY * 0.028 : 0);

    u.yaw += (targetYaw - u.yaw) * damping;
    u.pitch += (targetPitch - u.pitch) * damping;

    const dx = rig.px - rig.tx;
    const dy = rig.py - rig.ty;
    const dz = rig.pz - rig.tz;

    const cosY = Math.cos(u.yaw);
    const sinY = Math.sin(u.yaw);
    const rx = dx * cosY - dz * sinY;
    const rz = dx * sinY + dz * cosY;

    camera.position.set(
      rig.tx + rx,
      Math.max(1.1, rig.ty + dy + u.pitch * 5.2),
      rig.tz + rz
    );
    camera.lookAt(rig.tx, rig.ty, rig.tz);

    if ('fov' in camera && Math.abs((camera as { fov: number }).fov - rig.fov) > 0.04) {
      (camera as { fov: number; updateProjectionMatrix: () => void }).fov = rig.fov;
      (camera as { fov: number; updateProjectionMatrix: () => void }).updateProjectionMatrix();
    }

    // Update FPS & live camera telemetry without touching React state
    fpsAccum.current.frames += 1;
    fpsAccum.current.elapsed += delta;
    if (fpsAccum.current.elapsed >= 0.5) {
      const fps = fpsAccum.current.frames / Math.max(0.016, fpsAccum.current.elapsed);
      telemetryRef.current = {
        fpsEstimate: fps,
        cameraPosition: [
          Number(camera.position.x.toFixed(2)),
          Number(camera.position.y.toFixed(2)),
          Number(camera.position.z.toFixed(2)),
        ],
        cameraTarget: [
          Number(rig.tx.toFixed(2)),
          Number(rig.ty.toFixed(2)),
          Number(rig.tz.toFixed(2)),
        ],
        canvasWidth: gl.domElement.clientWidth,
        canvasHeight: gl.domElement.clientHeight,
        canvasMounted: true,
      };
      fpsAccum.current.frames = 0;
      fpsAccum.current.elapsed = 0;
    }
  });

  return null;
}
