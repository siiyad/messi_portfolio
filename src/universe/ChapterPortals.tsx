import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { getImage, type ChapterId } from '../data/media/images';
import { WORLD_CONFIGS, WORLD_ORDER } from './worldConfig';
import { createPortalGateMaterial } from './shaders';
import { createMuseumFloorTexture } from './textures';

interface ChapterPortalsProps {
  activeChapter: ChapterId;
  reducedMotion: boolean;
  onSelectChapter: (chapter: ChapterId, worldPos: [number, number, number]) => void;
}

function SinglePortal({
  chapter,
  position,
  rotationY,
  isActive,
  reducedMotion,
  onSelect,
}: {
  chapter: ChapterId;
  position: [number, number, number];
  rotationY: number;
  isActive: boolean;
  reducedMotion: boolean;
  onSelect: () => void;
}) {
  const cfg = WORLD_CONFIGS[chapter];
  const img = getImage(cfg.heroImageId);
  const texture = useTexture(img?.src ?? '');
  const [hovered, setHovered] = useState(false);

  const gateMat = useMemo(
    () => createPortalGateMaterial(cfg.palette.primary, cfg.palette.accent),
    [cfg.palette.primary, cfg.palette.accent]
  );
  const beamRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
  }, [texture]);

  useEffect(() => {
    return () => {
      gateMat.dispose();
    };
  }, [gateMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      gateMat.uniforms.uTime.value = state.clock.elapsedTime;
    }
    const targetActive = hovered ? 1.0 : isActive ? 0.7 : 0.22;
    gateMat.uniforms.uActive.value += (targetActive - gateMat.uniforms.uActive.value) * Math.min(1, dt * 6);
    if (beamRef.current) {
      const targetScale = hovered ? 1.08 : 1.0;
      beamRef.current.scale.x += (targetScale - beamRef.current.scale.x) * Math.min(1, dt * 6);
    }
  });

  const frameW = 3.2;
  const frameH = 5.1;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Plinth step */}
      <mesh position={[0, 0.16, 0]} receiveShadow>
        <boxGeometry args={[frameW + 1.1, 0.32, 1.4]} />
        <meshStandardMaterial color="#12161e" roughness={0.4} metalness={0.45} />
      </mesh>
      <mesh position={[0, 0.33, 0.65]}>
        <boxGeometry args={[frameW + 0.9, 0.05, 0.06]} />
        <meshStandardMaterial
          color={cfg.palette.primary}
          emissive={cfg.palette.primary}
          emissiveIntensity={hovered || isActive ? 2.2 : 0.95}
          toneMapped={false}
        />
      </mesh>

      {/* Architectural portal arch pillars & lintel */}
      <mesh ref={beamRef} position={[0, 0.32 + frameH / 2, 0]} castShadow>
        <boxGeometry args={[frameW + 0.42, frameH + 0.36, 0.28]} />
        <meshStandardMaterial color="#171c26" metalness={0.78} roughness={0.26} />
      </mesh>

      {/* Illuminated side rails */}
      {[-frameW / 2 - 0.12, frameW / 2 + 0.12].map((x) => (
        <mesh key={x} position={[x, 0.32 + frameH / 2, 0.15]}>
          <boxGeometry args={[0.08, frameH + 0.1, 0.05]} />
          <meshStandardMaterial
            color={hovered || isActive ? cfg.palette.accent : cfg.palette.primary}
            emissive={hovered || isActive ? cfg.palette.accent : cfg.palette.primary}
            emissiveIntensity={hovered ? 2.5 : isActive ? 1.8 : 0.85}
            toneMapped={false}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.32 + frameH + 0.1, 0.15]}>
        <boxGeometry args={[frameW + 0.32, 0.08, 0.05]} />
        <meshStandardMaterial
          color={hovered || isActive ? cfg.palette.accent : cfg.palette.primary}
          emissive={hovered || isActive ? cfg.palette.accent : cfg.palette.primary}
          emissiveIntensity={hovered ? 2.5 : isActive ? 1.8 : 0.85}
          toneMapped={false}
        />
      </mesh>

      {/* Authentic club photograph inside the portal doorway */}
      <mesh position={[0, 0.32 + frameH / 2, 0.155]}>
        <planeGeometry args={[frameW - 0.06, frameH - 0.08]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#ffffff"
          emissiveIntensity={0.28}
          roughness={0.5}
          metalness={0.04}
        />
      </mesh>

      {/* Custom GLSL energy-gate shimmer overlay */}
      <mesh position={[0, 0.32 + frameH / 2, 0.175]} material={gateMat}>
        <planeGeometry args={[frameW - 0.02, frameH - 0.04]} />
      </mesh>
    </group>
  );
}

export function ChapterPortals({
  activeChapter,
  reducedMotion,
  onSelectChapter,
}: ChapterPortalsProps) {
  const floorTex = useMemo(() => createMuseumFloorTexture('#12161f'), []);
  useEffect(() => () => floorTex.dispose(), [floorTex]);

  const placements: Array<{
    chapter: ChapterId;
    pos: [number, number, number];
    rotY: number;
  }> = [
    { chapter: 'argentina', pos: [-6.8, 0, -1.8], rotY: 0.28 },
    { chapter: 'barcelona', pos: [-2.35, 0, -3.5], rotY: 0.1 },
    { chapter: 'psg', pos: [2.35, 0, -3.5], rotY: -0.1 },
    { chapter: 'inter-miami', pos: [6.8, 0, -1.8], rotY: -0.28 },
  ];

  return (
    <group name="chapter-portals">
      {/* Dark architectural exhibition deck */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -1]} receiveShadow>
        <circleGeometry args={[18, 56]} />
        <meshStandardMaterial
          map={floorTex}
          roughness={0.28}
          metalness={0.25}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -2]}>
        <ringGeometry args={[10.8, 11.0, 64]} />
        <meshStandardMaterial
          color={WORLD_CONFIGS[activeChapter].palette.accent}
          emissive={WORLD_CONFIGS[activeChapter].palette.accent}
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>

      {WORLD_ORDER.map((chapter, idx) => {
        const p = placements[idx];
        return (
          <SinglePortal
            key={chapter}
            chapter={chapter}
            position={p.pos}
            rotationY={p.rotY}
            isActive={chapter === activeChapter}
            reducedMotion={reducedMotion}
            onSelect={() => onSelectChapter(chapter, p.pos)}
          />
        );
      })}
    </group>
  );
}
