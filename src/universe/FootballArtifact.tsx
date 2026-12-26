import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { StationId, WorldConfig } from './types';
import { createFootballTextures } from './textures';

interface FootballArtifactProps {
  config: WorldConfig;
  station: StationId;
  reducedMotion: boolean;
  kickNonce: number;
  onSelect: () => void;
}

/**
 * Interactive 32-panel truncated-icosahedron match football.
 * - Real procedural Voronoi icosahedron texture (12 dark pentagons + 20 stitched hexagons)
 * - Bump + roughness + clearcoat PBR material
 * - Drag spin inertia, hover elevation, click focus, kick impulse & gentle scroll rotation
 */
export function FootballArtifact({
  config,
  station,
  reducedMotion,
  kickNonce,
  onSelect,
}: FootballArtifactProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ballRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const dragState = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    velX: 0.25,
    velY: 0,
    bounceY: 0,
    bounceVel: 0,
  });

  const textures = useMemo(
    () => createFootballTextures(config.palette.accent),
    [config.palette.accent]
  );

  useEffect(() => {
    return () => {
      textures.map.dispose();
      textures.bumpMap.dispose();
      textures.roughnessMap.dispose();
    };
  }, [textures]);

  // Tactile kick impulse from UI control
  useEffect(() => {
    if (kickNonce <= 0) return;
    dragState.current.velX = 5.4;
    dragState.current.velY = 2.6;
    dragState.current.bounceVel = reducedMotion ? 0 : 4.2;
  }, [kickNonce, reducedMotion]);

  const isStadium = station === 'stadium';
  const isBallStation = station === 'ball';
  const visible = isStadium || isBallStation;

  useFrame((state, delta) => {
    if (!visible || !ballRef.current || !groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const ds = dragState.current;

    // Spin inertia + gentle idle rotation
    if (!ds.active) {
      ballRef.current.rotation.y += (reducedMotion ? 0 : ds.velX) * dt;
      ballRef.current.rotation.x += (reducedMotion ? 0 : ds.velY) * dt;
      const idle = reducedMotion ? 0 : 0.26;
      ds.velX += (idle - ds.velX) * (1 - Math.exp(-1.6 * dt));
      ds.velY += (0 - ds.velY) * (1 - Math.exp(-2.2 * dt));
    }

    // Bounce physics after kick
    if (ds.bounceY > 0 || ds.bounceVel > 0) {
      ds.bounceVel -= 14.5 * dt;
      ds.bounceY += ds.bounceVel * dt;
      if (ds.bounceY <= 0) {
        ds.bounceY = 0;
        ds.bounceVel = Math.abs(ds.bounceVel) > 0.65 ? -ds.bounceVel * 0.45 : 0;
      }
    }

    const basePos: [number, number, number] = isBallStation ? [0.35, 1.32, 0] : [-0.65, 1.34, 6.2];
    const floatY = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.4) * 0.09;
    const hoverLift = hovered ? 0.14 : 0;
    groupRef.current.position.lerp(
      new THREE.Vector3(basePos[0], basePos[1] + floatY + hoverLift + ds.bounceY, basePos[2]),
      1 - Math.exp(-6 * dt)
    );

    const targetScale = isBallStation ? 1.18 : hovered ? 1.05 : 0.92;
    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      1 - Math.exp(-7 * dt)
    );
  });

  if (!visible) return null;

  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    dragState.current.active = true;
    dragState.current.lastX = e.clientX;
    dragState.current.lastY = e.clientY;
  };

  const onPointerMove = (e: ThreeEvent<PointerEvent>) => {
    if (!dragState.current.active || !ballRef.current) return;
    e.stopPropagation();
    const dx = e.clientX - dragState.current.lastX;
    const dy = e.clientY - dragState.current.lastY;
    dragState.current.lastX = e.clientX;
    dragState.current.lastY = e.clientY;
    ballRef.current.rotation.y += dx * 0.014;
    ballRef.current.rotation.x += dy * 0.011;
    dragState.current.velX = dx * 0.45;
    dragState.current.velY = dy * 0.35;
  };

  const onPointerUp = () => {
    dragState.current.active = false;
  };

  return (
    <group>
      <group ref={groupRef} position={[-0.65, 1.34, 6.2]}>
        <mesh
          ref={ballRef}
          castShadow
          receiveShadow
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            document.body.style.cursor = 'grab';
          }}
          onPointerOut={() => {
            setHovered(false);
            dragState.current.active = false;
            document.body.style.cursor = '';
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onClick={(e) => {
            e.stopPropagation();
            onSelect();
          }}
        >
          <sphereGeometry args={[0.92, 48, 36]} />
          <meshPhysicalMaterial
            map={textures.map}
            bumpMap={textures.bumpMap}
            bumpScale={0.045}
            roughnessMap={textures.roughnessMap}
            roughness={0.62}
            metalness={0.04}
            clearcoat={0.42}
            clearcoatRoughness={0.28}
          />
        </mesh>

        {/* Subtle glowing orbital ring on Ball exhibition view */}
        {isBallStation && (
          <mesh rotation={[Math.PI / 2.25, 0.25, 0]}>
            <torusGeometry args={[1.48, 0.018, 12, 72]} />
            <meshStandardMaterial
              color={config.palette.accent}
              emissive={config.palette.accent}
              emissiveIntensity={1.2}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        )}
      </group>

      {/* Grounded exhibition pedestal ring on Ball station */}
      {isBallStation && (
        <group position={[0.35, 0.06, 0]}>
          <mesh receiveShadow>
            <cylinderGeometry args={[2.1, 2.35, 0.14, 48]} />
            <meshStandardMaterial color="#10131a" roughness={0.35} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.08, 0.035, 10, 64]} />
            <meshStandardMaterial
              color={config.palette.accent}
              emissive={config.palette.accent}
              emissiveIntensity={1.35}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
