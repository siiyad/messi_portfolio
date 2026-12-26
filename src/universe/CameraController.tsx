import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import type { ChapterId } from '../data/media/images';
import type { StationId, WorldConfig } from './types';
import { getChapterIntroSequence } from './worldConfig';

export interface CameraFocusOverride {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
}

interface CameraControllerProps {
  chapter: ChapterId;
  config: WorldConfig;
  station: StationId;
  introToken: number;
  focusOverride: CameraFocusOverride | null;
  reducedMotion: boolean;
  onIntroComplete?: () => void;
  orbitDragEnabled: boolean;
  onOrbitChange?: (yaw: number, pitch: number) => void;
}

/**
 * SINGLE authoritative camera controller for the entire 3D universe.
 *
 * All GSAP camera timelines animate a single mutable rig state (`rig`),
 * and `useFrame` blends that rig with gentle clamped pointer/drag offsets
 * before writing `camera.position`, `camera.fov`, and `camera.lookAt`.
 * React state is never mutated inside `useFrame`.
 */
export function CameraController({
  chapter,
  config,
  station,
  introToken,
  focusOverride,
  reducedMotion,
  onIntroComplete,
  orbitDragEnabled,
}: CameraControllerProps) {
  const { camera, size, gl } = useThree();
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
  const scrollRatioRef = useRef(0);

  // Listen to subtle page scroll for gentle camera drift while on stadium station
  useEffect(() => {
    const onScroll = () => {
      const ratio = Math.min(1, Math.max(0, window.scrollY / Math.max(1, window.innerHeight)));
      scrollRatioRef.current = ratio;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Gentle drag orbit + subtle pointer parallax on the canvas element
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
          -0.65,
          Math.min(0.65, userOffset.current.targetYaw - dx * 0.0042)
        );
        userOffset.current.targetPitch = Math.max(
          -0.28,
          Math.min(0.32, userOffset.current.targetPitch + dy * 0.0028)
        );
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
  }, [gl.domElement, orbitDragEnabled]);

  // Compute responsive portrait/mobile adjusted camera preset
  const computePreset = (
    rawPos: [number, number, number],
    rawTarget: [number, number, number],
    rawFov: number,
    mobileZoomFactor = 1.32,
    mobileYOffset = 0.6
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
      fov: rawFov + portraitBlend * 6,
    };
  };

  // Drive GSAP camera transitions (single owner)
  useEffect(() => {
    timelineRef.current?.kill();
    const rig = rigRef.current;

    const shouldRunIntro =
      station === 'stadium' &&
      !focusOverride &&
      introToken !== lastIntroToken.current &&
      !reducedMotion;

    if (shouldRunIntro) {
      lastIntroToken.current = introToken;
      lastChapterRef.current = chapter;
      userOffset.current.targetYaw = 0;
      userOffset.current.targetPitch = 0;

      const sequence = getChapterIntroSequence(chapter);
      const start = computePreset(
        sequence[0].position,
        sequence[0].target,
        config.camera.stadium.fov + 4,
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
        onComplete: () => onIntroComplete?.(),
      });

      for (let i = 1; i < sequence.length; i += 1) {
        const beat = sequence[i];
        const adjusted = computePreset(
          beat.position,
          beat.target,
          i === sequence.length - 1 ? config.camera.stadium.fov : config.camera.stadium.fov + 3,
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
      };
    }

    // Standard station / chapter / focus transition
    const basePreset = config.camera[station];
    const desired = focusOverride
      ? computePreset(
          focusOverride.position,
          focusOverride.target,
          focusOverride.fov ?? basePreset.fov,
          1.22,
          0.25
        )
      : computePreset(
          basePreset.position,
          basePreset.target,
          basePreset.fov,
          basePreset.mobileZoomFactor,
          basePreset.mobileYOffset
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
      return;
    }

    const duration = lastChapterRef.current !== chapter ? 1.35 : 1.05;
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
  }, [chapter, station, introToken, focusOverride, reducedMotion, size.width, size.height]);

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05);
    const rig = rigRef.current;
    const u = userOffset.current;

    const damping = 1 - Math.exp(-5.5 * dt);
    const targetYaw = reducedMotion ? 0 : u.targetYaw + (orbitDragEnabled ? -u.pointerX * 0.045 : 0);
    const targetPitch = reducedMotion ? 0 : u.targetPitch + (orbitDragEnabled ? u.pointerY * 0.025 : 0);

    u.yaw += (targetYaw - u.yaw) * damping;
    u.pitch += (targetPitch - u.pitch) * damping;

    const dx = rig.px - rig.tx;
    const dy = rig.py - rig.ty;
    const dz = rig.pz - rig.tz;

    // Rotate camera offset smoothly around target by yaw/pitch
    const cosY = Math.cos(u.yaw);
    const sinY = Math.sin(u.yaw);
    const rx = dx * cosY - dz * sinY;
    const rz = dx * sinY + dz * cosY;

    // Gentle scroll lift while viewing stadium opening
    const scrollLift = !reducedMotion && station === 'stadium' ? scrollRatioRef.current * 4.2 : 0;
    const scrollPush = !reducedMotion && station === 'stadium' ? -scrollRatioRef.current * 3.8 : 0;

    camera.position.set(
      rig.tx + rx,
      Math.max(1.05, rig.ty + dy + u.pitch * 6.0 + scrollLift),
      rig.tz + rz + scrollPush
    );
    camera.lookAt(rig.tx, rig.ty + scrollLift * 0.28, rig.tz);

    if ('fov' in camera && Math.abs((camera as { fov: number }).fov - rig.fov) > 0.05) {
      (camera as { fov: number; updateProjectionMatrix: () => void }).fov = rig.fov;
      (camera as { fov: number; updateProjectionMatrix: () => void }).updateProjectionMatrix();
    }
  });

  return null;
}
